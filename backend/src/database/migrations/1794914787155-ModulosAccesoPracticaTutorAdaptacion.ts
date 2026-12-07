import { MigrationInterface, QueryRunner } from "typeorm";

export class ModulosAccesoPracticaTutorAdaptacion1794914787155 implements MigrationInterface {
    name = 'ModulosAccesoPracticaTutorAdaptacion1794914787155'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "aulas" ("id" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "codigo" character varying(12) NOT NULL, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "docenteId" integer NOT NULL, CONSTRAINT "UQ_1904708514ded6d496e29eab0ac" UNIQUE ("codigo"), CONSTRAINT "PK_1c24faf8a7f2309f6b44679ee91" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."usuarios_rol_enum" AS ENUM('estudiante', 'docente')`);
        await queryRunner.query(`CREATE TYPE "public"."usuarios_niveleducativo_enum" AS ENUM('secundaria', 'universidad')`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" SERIAL NOT NULL, "nombre" character varying(80) NOT NULL, "rol" "public"."usuarios_rol_enum" NOT NULL, "usuario" character varying(60), "claveHash" character varying(200), "nivelEducativo" "public"."usuarios_niveleducativo_enum", "tokenHash" character varying(64), "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "aulaId" integer, CONSTRAINT "UQ_0790a401b9d234fa921e9aa1777" UNIQUE ("usuario"), CONSTRAINT "UQ_f128d6069c2f5b2fc2d3d27f739" UNIQUE ("tokenHash"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_135701d57239271aed54a2c205" ON "usuarios"  ("aulaId", "nombre") WHERE "aulaId" IS NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."perfiles_tema_dificultadactual_enum" AS ENUM('facil', 'medio', 'dificil')`);
        await queryRunner.query(`CREATE TABLE "perfiles_tema" ("id" SERIAL NOT NULL, "dificultadActual" "public"."perfiles_tema_dificultadactual_enum" NOT NULL DEFAULT 'facil', "aciertos" integer NOT NULL DEFAULT '0', "fallos" integer NOT NULL DEFAULT '0', "ayudasUsadas" integer NOT NULL DEFAULT '0', "aciertosSeguidosSinAyuda" integer NOT NULL DEFAULT '0', "fallosSeguidos" integer NOT NULL DEFAULT '0', "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(), "estudianteId" integer NOT NULL, "temaId" integer NOT NULL, CONSTRAINT "UQ_42eab14a9240839122b9e3e531d" UNIQUE ("estudianteId", "temaId"), CONSTRAINT "PK_e6d758545d85476545c69bc6f8d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "intentos" ("id" SERIAL NOT NULL, "respuesta" text NOT NULL, "correcto" boolean NOT NULL, "nivelAyudaUsado" smallint NOT NULL DEFAULT '0', "duracionSeg" integer, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "estudianteId" integer NOT NULL, "ejercicioId" integer NOT NULL, "tipoErrorId" integer, CONSTRAINT "PK_cbce238fd69ec727306ebf3ae1e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_cffba3a6694e1d532d4c6d6aff" ON "intentos"  ("estudianteId", "ejercicioId") `);
        await queryRunner.query(`CREATE TYPE "public"."ayudas_solicitadas_origen_enum" AS ENUM('ia', 'predefinida')`);
        await queryRunner.query(`CREATE TABLE "ayudas_solicitadas" ("id" SERIAL NOT NULL, "nivel" smallint NOT NULL, "mensaje" text NOT NULL, "origen" "public"."ayudas_solicitadas_origen_enum" NOT NULL, "creadoEn" TIMESTAMP NOT NULL DEFAULT now(), "estudianteId" integer NOT NULL, "ejercicioId" integer NOT NULL, CONSTRAINT "PK_0b5eed459ce70b67c23e68fdf63" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8798300378c2628910cd39321a" ON "ayudas_solicitadas"  ("estudianteId", "ejercicioId") `);
        await queryRunner.query(`ALTER TABLE "aulas" ADD CONSTRAINT "FK_d6df1e044b9936ebdcfc1db6db7" FOREIGN KEY ("docenteId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "usuarios" ADD CONSTRAINT "FK_d36654ccefd69608dc7a418545a" FOREIGN KEY ("aulaId") REFERENCES "aulas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "perfiles_tema" ADD CONSTRAINT "FK_47c9eba9acbd1f2d3dc62d6cafc" FOREIGN KEY ("estudianteId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "perfiles_tema" ADD CONSTRAINT "FK_8a5d13c73ffd4f8c9faf2b299d9" FOREIGN KEY ("temaId") REFERENCES "temas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "intentos" ADD CONSTRAINT "FK_ef793ba0757164c116731bc0c3c" FOREIGN KEY ("estudianteId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "intentos" ADD CONSTRAINT "FK_2f0173b996b17f66439dc75d90d" FOREIGN KEY ("ejercicioId") REFERENCES "ejercicios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "intentos" ADD CONSTRAINT "FK_864f95caee637779c54da0a7296" FOREIGN KEY ("tipoErrorId") REFERENCES "tipos_error"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ayudas_solicitadas" ADD CONSTRAINT "FK_16c2e07c2ecf45d65a6d4720d4c" FOREIGN KEY ("estudianteId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ayudas_solicitadas" ADD CONSTRAINT "FK_64addcbfbf8b0c95b0dc4f70db4" FOREIGN KEY ("ejercicioId") REFERENCES "ejercicios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ayudas_solicitadas" DROP CONSTRAINT "FK_64addcbfbf8b0c95b0dc4f70db4"`);
        await queryRunner.query(`ALTER TABLE "ayudas_solicitadas" DROP CONSTRAINT "FK_16c2e07c2ecf45d65a6d4720d4c"`);
        await queryRunner.query(`ALTER TABLE "intentos" DROP CONSTRAINT "FK_864f95caee637779c54da0a7296"`);
        await queryRunner.query(`ALTER TABLE "intentos" DROP CONSTRAINT "FK_2f0173b996b17f66439dc75d90d"`);
        await queryRunner.query(`ALTER TABLE "intentos" DROP CONSTRAINT "FK_ef793ba0757164c116731bc0c3c"`);
        await queryRunner.query(`ALTER TABLE "perfiles_tema" DROP CONSTRAINT "FK_8a5d13c73ffd4f8c9faf2b299d9"`);
        await queryRunner.query(`ALTER TABLE "perfiles_tema" DROP CONSTRAINT "FK_47c9eba9acbd1f2d3dc62d6cafc"`);
        await queryRunner.query(`ALTER TABLE "usuarios" DROP CONSTRAINT "FK_d36654ccefd69608dc7a418545a"`);
        await queryRunner.query(`ALTER TABLE "aulas" DROP CONSTRAINT "FK_d6df1e044b9936ebdcfc1db6db7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8798300378c2628910cd39321a"`);
        await queryRunner.query(`DROP TABLE "ayudas_solicitadas"`);
        await queryRunner.query(`DROP TYPE "public"."ayudas_solicitadas_origen_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_cffba3a6694e1d532d4c6d6aff"`);
        await queryRunner.query(`DROP TABLE "intentos"`);
        await queryRunner.query(`DROP TABLE "perfiles_tema"`);
        await queryRunner.query(`DROP TYPE "public"."perfiles_tema_dificultadactual_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_135701d57239271aed54a2c205"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TYPE "public"."usuarios_niveleducativo_enum"`);
        await queryRunner.query(`DROP TYPE "public"."usuarios_rol_enum"`);
        await queryRunner.query(`DROP TABLE "aulas"`);
    }

}
