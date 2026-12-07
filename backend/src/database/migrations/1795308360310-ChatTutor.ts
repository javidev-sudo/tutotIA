import { MigrationInterface, QueryRunner } from "typeorm";

export class ChatTutor1795308360310 implements MigrationInterface {
    name = 'ChatTutor1795308360310'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."mensajes_tutor_rol_enum" AS ENUM('estudiante', 'tutor')`);
        await queryRunner.query(`CREATE TYPE "public"."mensajes_tutor_origen_enum" AS ENUM('ia', 'predefinida')`);
        await queryRunner.query(`CREATE TABLE "mensajes_tutor" ("id" SERIAL NOT NULL, "rol" "public"."mensajes_tutor_rol_enum" NOT NULL, "contenido" text NOT NULL, "origen" "public"."mensajes_tutor_origen_enum", "bloqueado" boolean NOT NULL DEFAULT false, "pideSolucion" boolean NOT NULL DEFAULT false, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "estudianteId" integer NOT NULL, "ejercicioId" integer NOT NULL, CONSTRAINT "PK_d2ab9f4ce38c34813bb46aa522b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a556b07796778d21805887e282" ON "mensajes_tutor"  ("estudianteId", "ejercicioId") `);
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" ADD CONSTRAINT "FK_4e764ae0bd41245884a9675d12f" FOREIGN KEY ("estudianteId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" ADD CONSTRAINT "FK_c19a4abf520fa3c7754a9025f47" FOREIGN KEY ("ejercicioId") REFERENCES "ejercicios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" DROP CONSTRAINT "FK_c19a4abf520fa3c7754a9025f47"`);
        await queryRunner.query(`ALTER TABLE "mensajes_tutor" DROP CONSTRAINT "FK_4e764ae0bd41245884a9675d12f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a556b07796778d21805887e282"`);
        await queryRunner.query(`DROP TABLE "mensajes_tutor"`);
        await queryRunner.query(`DROP TYPE "public"."mensajes_tutor_origen_enum"`);
        await queryRunner.query(`DROP TYPE "public"."mensajes_tutor_rol_enum"`);
    }

}
