-- AlterTable
ALTER TABLE `orders`
    ADD COLUMN `payos_order_code` BIGINT NULL,
    ADD COLUMN `payment_link_id` VARCHAR(100) NULL,
    ADD COLUMN `paid_at` DATETIME(3) NULL,
    ADD COLUMN `transaction_id` VARCHAR(100) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `orders_payos_order_code_key` ON `orders`(`payos_order_code`);
