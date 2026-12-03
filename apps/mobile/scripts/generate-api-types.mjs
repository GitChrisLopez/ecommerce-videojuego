import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(projectRoot, 'src/app/core/api/generated/api-types.ts');
const sourceUrl = process.env.API_OPENAPI_URL ?? 'http://localhost:3000/docs-json';

function quote(value) {
    return JSON.stringify(value);
}

function schemaType(schema = {}) {
    let result;
    if (schema.$ref) {
        const name = schema.$ref.split('/').at(-1);
        result = `components["schemas"][${quote(name)}]`;
    } else if (schema.enum) {
        result = schema.enum.map((value) => typeof value === 'string' ? quote(value) : String(value)).join(' | ');
    } else if (schema.oneOf || schema.anyOf) {
        result = (schema.oneOf ?? schema.anyOf).map(schemaType).join(' | ');
    } else if (schema.allOf) {
        result = schema.allOf.map(schemaType).join(' & ');
    } else if (schema.type === 'array') {
        result = `Array<${schemaType(schema.items ?? {})}>`;
    } else if (schema.type === 'object' || schema.properties) {
        const required = new Set(schema.required ?? []);
        const properties = Object.entries(schema.properties ?? {}).map(([name, property]) =>
            `    ${quote(name)}${required.has(name) ? '' : '?'}: ${schemaType(property)};`,
        );
        if (schema.additionalProperties === true) properties.push('    [key: string]: unknown;');
        else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
            properties.push(`    [key: string]: ${schemaType(schema.additionalProperties)};`);
        }
        result = properties.length ? `{\n${properties.join('\n')}\n}` : 'Record<string, unknown>';
    } else {
        result = ({ string: 'string', integer: 'number', number: 'number', boolean: 'boolean' })[schema.type] ?? 'unknown';
    }

    if (schema.nullable && !result.includes('null')) result = `${result} | null`;
    return result;
}

function parametersType(parameters, location) {
    const selected = (parameters ?? []).filter((parameter) => parameter.in === location);
    if (selected.length === 0) return undefined;
    const fields = selected.map((parameter) =>
        `    ${quote(parameter.name)}${parameter.required ? '' : '?'}: ${schemaType(parameter.schema)};`,
    );
    return `{\n${fields.join('\n')}\n  }`;
}

function operationType(operation, pathParameters = []) {
    const parameters = [...pathParameters, ...(operation.parameters ?? [])];
    const fields = [];
    const pathParams = parametersType(parameters, 'path');
    const queryParams = parametersType(parameters, 'query');
    if (pathParams || queryParams) {
        fields.push(`  parameters: {\n${pathParams ? `    path?: ${pathParams};\n` : ''}${queryParams ? `    query?: ${queryParams};\n` : ''}  };`);
    }

    const requestSchema = operation.requestBody?.content?.['application/json']?.schema;
    if (requestSchema) fields.push(`  requestBody: { content: { "application/json": ${schemaType(requestSchema)} } };`);

    const responses = Object.entries(operation.responses ?? {}).map(([status, response]) => {
        const schema = response.content?.['application/json']?.schema;
        const content = schema ? `{ content: { "application/json": ${schemaType(schema)} } }` : 'Record<string, never>';
        return `    ${quote(status)}: ${content};`;
    });
    fields.push(`  responses: {\n${responses.join('\n')}\n  };`);
    return `{\n${fields.join('\n')}\n}`;
}

const response = await fetch(sourceUrl);
if (!response.ok) throw new Error(`No se pudo leer OpenAPI desde ${sourceUrl}: HTTP ${response.status}`);
const document = await response.json();
if (!document.openapi || !document.paths || !document.components?.schemas) {
    throw new Error('El documento recibido no contiene paths y components.schemas de OpenAPI.');
}

const schemaEntries = Object.entries(document.components.schemas).map(([name, schema]) =>
    `    ${quote(name)}: ${schemaType(schema)};`,
);
const pathEntries = Object.entries(document.paths).map(([path, item]) => {
    const methods = Object.entries(item)
        .filter(([method, operation]) => ['get', 'post', 'put', 'patch', 'delete'].includes(method) && operation && typeof operation === 'object')
        .map(([method, operation]) => `    ${method}: ${operationType(operation, item.parameters)};`);
    return `  ${quote(path)}: {\n${methods.join('\n')}\n  };`;
});

const output = `/* Generated from the service OpenAPI document. Do not edit by hand. */\n\nexport interface components {\n  schemas: {\n${schemaEntries.join('\n')}\n  };\n}\n\nexport interface paths {\n${pathEntries.join('\n')}\n}\n`;
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, output, 'utf8');
console.log(`Contratos generados desde ${sourceUrl}`);
