-- CreateTable
CREATE TABLE "Resena" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "calificacion" INTEGER NOT NULL,
    "comentario" TEXT NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Resena_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Resena_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AjusteInventario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "variacion" INTEGER NOT NULL,
    "motivo" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    CONSTRAINT "AjusteInventario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AjusteInventario_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_KeyDigital" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productoId" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ordenId" TEXT,
    "ajusteInventarioId" TEXT,
    CONSTRAINT "KeyDigital_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "KeyDigital_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "KeyDigital_ajusteInventarioId_fkey" FOREIGN KEY ("ajusteInventarioId") REFERENCES "AjusteInventario" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_KeyDigital" ("clave", "creadoEn", "estado", "id", "ordenId", "productoId") SELECT "clave", "creadoEn", "estado", "id", "ordenId", "productoId" FROM "KeyDigital";
DROP TABLE "KeyDigital";
ALTER TABLE "new_KeyDigital" RENAME TO "KeyDigital";
CREATE UNIQUE INDEX "KeyDigital_clave_key" ON "KeyDigital"("clave");
CREATE INDEX "KeyDigital_productoId_estado_idx" ON "KeyDigital"("productoId", "estado");
CREATE INDEX "KeyDigital_ordenId_idx" ON "KeyDigital"("ordenId");
CREATE INDEX "KeyDigital_ajusteInventarioId_idx" ON "KeyDigital"("ajusteInventarioId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Resena_productoId_fecha_idx" ON "Resena"("productoId", "fecha");

-- CreateIndex
CREATE INDEX "Resena_usuarioId_productoId_idx" ON "Resena"("usuarioId", "productoId");

-- CreateIndex
CREATE INDEX "AjusteInventario_productoId_fecha_idx" ON "AjusteInventario"("productoId", "fecha");

-- CreateIndex
CREATE INDEX "AjusteInventario_usuarioId_fecha_idx" ON "AjusteInventario"("usuarioId", "fecha");
