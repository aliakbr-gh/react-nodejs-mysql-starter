/*
  Warnings:

  - The primary key for the `logs` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `log_id` on the `logs` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.

*/
-- AlterTable
ALTER TABLE `logs` DROP PRIMARY KEY,
    MODIFY `log_id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`log_id`);
