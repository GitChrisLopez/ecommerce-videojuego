import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PersistenceModule } from '../infra/persistence.module.js';
import { CatalogService } from './catalog.service.js';
import { CategoriesController, GenresController } from './taxonomy.controller.js';
import { InventoryController, ProductsController } from './products.controller.js';
import { ProductImagesController } from './product-images.controller.js';

@Module({
    imports: [AuthModule, PersistenceModule],
    controllers: [ProductsController, ProductImagesController, InventoryController, CategoriesController, GenresController],
    providers: [CatalogService],
})
export class CatalogModule {}
