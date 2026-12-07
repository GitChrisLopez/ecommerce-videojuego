
Alumnos —
Chris Fitch Lopez 252379
Maria Jose Enriquez Lara 252337 
Angel Gabriel Beltran Duarte 244865


Fecha —
20/09/2026


Materia —
Temas Emergentes de Aplicaciones Web


Profesor —
Martin Guadalupe Bernal Lugo 

Instrucciones para ejecutar el programa:
1. Descargar u obtener el programa desde el repositorio de Git.
2. Obtener las dependencias necesarias de Node ejecutando el comando de instalación en la terminal:
npm install -D @types/node
npx tsc --init
3. Abrir la terminal en la carpeta del proyecto que contiene el código.
4. Ejecutar el comando de pruebas escribiendo en la consola:
npm run escenarios
5. Revisar los tres escenarios que se ejecutan de forma automática en la consola:
Escenario 1 (Compra válida): 
Simula la compra de dos copias de Elden Ring por un usuario cliente válido (usr-1), procesando la orden con éxito, restando el stock y generando las llaves digitales.
Escenario 2 (Compra rechazada por falta de stock): Intenta comprar Undertale (prod-2) con un stock de 0, lo que detiene la ejecución y muestra un error de stock insuficiente. 
Escenario 3 (Compra rechazada por producto inactivo): Intenta comprar GTA 6 (prod-3) que tiene la propiedad activo en falso, interrumpiendo el proceso y mostrando un error de producto inactivo.  
