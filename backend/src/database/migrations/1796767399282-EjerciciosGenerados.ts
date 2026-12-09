import { MigrationInterface, QueryRunner } from "typeorm";

export class EjerciciosGenerados1796767399282 implements MigrationInterface {
    name = 'EjerciciosGenerados1796767399282'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ejercicios" ADD "generadoPorIa" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "ejercicios" ADD "generadoParaId" integer`);
        await queryRunner.query(`ALTER TABLE "ejercicios" ADD CONSTRAINT "FK_332127740a2cd63dd68737653bc" FOREIGN KEY ("generadoParaId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ejercicios" DROP CONSTRAINT "FK_332127740a2cd63dd68737653bc"`);
        await queryRunner.query(`ALTER TABLE "ejercicios" DROP COLUMN "generadoParaId"`);
        await queryRunner.query(`ALTER TABLE "ejercicios" DROP COLUMN "generadoPorIa"`);
    }

}
