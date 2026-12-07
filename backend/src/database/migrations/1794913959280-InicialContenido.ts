import { MigrationInterface, QueryRunner } from "typeorm";

export class InicialContenido1794913959280 implements MigrationInterface {
    name = 'InicialContenido1794913959280'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "materias" ("id" SERIAL NOT NULL, "slug" character varying(50) NOT NULL, "nombre" character varying(100) NOT NULL, CONSTRAINT "UQ_506c351cdbbde74b33f90f429b4" UNIQUE ("slug"), CONSTRAINT "PK_3715a51974d6fcefbc528059df6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "temas" ("id" SERIAL NOT NULL, "slug" character varying(80) NOT NULL, "nombre" character varying(150) NOT NULL, "materiaId" integer NOT NULL, CONSTRAINT "UQ_64c401f1fc021b72e06ee653666" UNIQUE ("materiaId", "slug"), CONSTRAINT "PK_8c74c55b130d5a91f7d5f575d63" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "tipos_error" ("id" SERIAL NOT NULL, "codigo" character varying(60) NOT NULL, "nombre" character varying(120) NOT NULL, "descripcion" text NOT NULL, "materiaId" integer, CONSTRAINT "UQ_29c366207f8e9fd717272e54f27" UNIQUE ("codigo"), CONSTRAINT "PK_ff968cc56efb231a1a40d8b3cbe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."ejercicios_dificultad_enum" AS ENUM('facil', 'medio', 'dificil')`);
        await queryRunner.query(`CREATE TYPE "public"."ejercicios_niveleducativo_enum" AS ENUM('secundaria', 'universidad')`);
        await queryRunner.query(`CREATE TYPE "public"."ejercicios_tiporespuesta_enum" AS ENUM('numerica', 'texto', 'codigo')`);
        await queryRunner.query(`CREATE TABLE "ejercicios" ("id" SERIAL NOT NULL, "enunciado" text NOT NULL, "dificultad" "public"."ejercicios_dificultad_enum" NOT NULL, "nivelEducativo" "public"."ejercicios_niveleducativo_enum" NOT NULL, "tipoRespuesta" "public"."ejercicios_tiporespuesta_enum" NOT NULL, "solucion" jsonb NOT NULL, "pasos" jsonb NOT NULL DEFAULT '[]', "pistas" jsonb NOT NULL DEFAULT '[]', "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "temaId" integer NOT NULL, CONSTRAINT "PK_b77292ecd4959c03cfccbc9ac31" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "ejercicio_errores_comunes" ("ejerciciosId" integer NOT NULL, "tiposErrorId" integer NOT NULL, CONSTRAINT "PK_1d79911896bc57672d68df35e38" PRIMARY KEY ("ejerciciosId", "tiposErrorId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_3413d538a3911b95f086fbc691" ON "ejercicio_errores_comunes"  ("ejerciciosId") `);
        await queryRunner.query(`CREATE INDEX "IDX_98a25f30df5c672a56def491f8" ON "ejercicio_errores_comunes"  ("tiposErrorId") `);
        await queryRunner.query(`ALTER TABLE "temas" ADD CONSTRAINT "FK_6fa512cf7c041b8541e9660ca79" FOREIGN KEY ("materiaId") REFERENCES "materias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "tipos_error" ADD CONSTRAINT "FK_70eab2be7af35a5f79ae9b24daa" FOREIGN KEY ("materiaId") REFERENCES "materias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ejercicios" ADD CONSTRAINT "FK_ffabb6383a8102ed0adb87e025b" FOREIGN KEY ("temaId") REFERENCES "temas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ejercicio_errores_comunes" ADD CONSTRAINT "FK_3413d538a3911b95f086fbc691f" FOREIGN KEY ("ejerciciosId") REFERENCES "ejercicios"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "ejercicio_errores_comunes" ADD CONSTRAINT "FK_98a25f30df5c672a56def491f8f" FOREIGN KEY ("tiposErrorId") REFERENCES "tipos_error"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ejercicio_errores_comunes" DROP CONSTRAINT "FK_98a25f30df5c672a56def491f8f"`);
        await queryRunner.query(`ALTER TABLE "ejercicio_errores_comunes" DROP CONSTRAINT "FK_3413d538a3911b95f086fbc691f"`);
        await queryRunner.query(`ALTER TABLE "ejercicios" DROP CONSTRAINT "FK_ffabb6383a8102ed0adb87e025b"`);
        await queryRunner.query(`ALTER TABLE "tipos_error" DROP CONSTRAINT "FK_70eab2be7af35a5f79ae9b24daa"`);
        await queryRunner.query(`ALTER TABLE "temas" DROP CONSTRAINT "FK_6fa512cf7c041b8541e9660ca79"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_98a25f30df5c672a56def491f8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3413d538a3911b95f086fbc691"`);
        await queryRunner.query(`DROP TABLE "ejercicio_errores_comunes"`);
        await queryRunner.query(`DROP TABLE "ejercicios"`);
        await queryRunner.query(`DROP TYPE "public"."ejercicios_tiporespuesta_enum"`);
        await queryRunner.query(`DROP TYPE "public"."ejercicios_niveleducativo_enum"`);
        await queryRunner.query(`DROP TYPE "public"."ejercicios_dificultad_enum"`);
        await queryRunner.query(`DROP TABLE "tipos_error"`);
        await queryRunner.query(`DROP TABLE "temas"`);
        await queryRunner.query(`DROP TABLE "materias"`);
    }

}
