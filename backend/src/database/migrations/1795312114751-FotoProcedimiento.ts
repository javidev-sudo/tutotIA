import { MigrationInterface, QueryRunner } from "typeorm";

export class FotoProcedimiento1795312114751 implements MigrationInterface {
    name = 'FotoProcedimiento1795312114751'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" ADD "imagen" bytea`);
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" ADD "imagenTipo" character varying(20)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" DROP COLUMN "imagenTipo"`);
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" DROP COLUMN "imagen"`);
    }

}
