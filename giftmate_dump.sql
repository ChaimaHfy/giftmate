-- MySQL dump 10.13  Distrib 8.0.43, for Linux (x86_64)
--
-- Host: localhost    Database: giftmate
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `gift_box_items`
--

DROP TABLE IF EXISTS `gift_box_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gift_box_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `gift_box_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_gift_boxes` (`gift_box_id`),
  KEY `idx_gift_box_items_product` (`product_id`),
  CONSTRAINT `fk_gift_box_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_gift_boxes` FOREIGN KEY (`gift_box_id`) REFERENCES `gift_boxes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gift_box_items`
--

LOCK TABLES `gift_box_items` WRITE;
/*!40000 ALTER TABLE `gift_box_items` DISABLE KEYS */;
INSERT INTO `gift_box_items` VALUES (1,1,1,2,10.00,20.00),(2,1,2,1,15.00,15.00),(3,2,1,2,10.00,20.00),(4,2,2,1,15.00,15.00),(5,3,1,1,10.00,10.00),(6,3,2,2,5.00,10.00),(7,4,1,1,10.00,10.00),(8,4,2,2,5.00,10.00);
/*!40000 ALTER TABLE `gift_box_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `gift_boxes`
--

DROP TABLE IF EXISTS `gift_boxes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gift_boxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gift_boxes_user` (`user_id`),
  CONSTRAINT `fk_gift_boxes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gift_boxes`
--

LOCK TABLES `gift_boxes` WRITE;
/*!40000 ALTER TABLE `gift_boxes` DISABLE KEYS */;
INSERT INTO `gift_boxes` VALUES (1,1,'Relax Gift Box',35.00,'2025-11-24 18:42:43'),(2,1,'Gateway Relax Gift Box',35.00,'2025-11-25 14:43:12'),(3,1,'Gateway Test Gift',20.00,'2025-11-25 17:53:40'),(4,1,'Gateway Test Gift',20.00,'2025-11-25 17:54:43');
/*!40000 ALTER TABLE `gift_boxes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_order_items_order` (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,2,10.00,20.00,'2025-11-24 17:32:17'),(2,1,2,1,15.50,15.50,'2025-11-24 17:32:17'),(3,2,1,2,10.00,20.00,'2025-11-25 14:45:28'),(4,2,2,1,15.50,15.50,'2025-11-25 14:45:28'),(5,3,1,2,10.00,20.00,'2025-11-25 17:02:52'),(6,3,2,1,15.50,15.50,'2025-11-25 17:02:52'),(7,4,2,1,19.99,19.99,'2025-12-22 17:00:41'),(8,4,1,1,24.90,24.90,'2025-12-22 17:00:41'),(9,5,1,1,24.90,24.90,'2026-01-20 16:36:11'),(10,5,2,1,19.99,19.99,'2026-01-20 16:36:11'),(11,6,1,1,24.90,24.90,'2026-01-23 17:41:36'),(12,6,2,1,19.99,19.99,'2026-01-23 17:41:36'),(13,7,1,1,24.90,24.90,'2026-01-23 17:46:01'),(14,7,2,1,19.99,19.99,'2026-01-23 17:46:01'),(15,8,1,1,24.90,24.90,'2026-01-23 17:48:35'),(16,8,2,1,19.99,19.99,'2026-01-23 17:48:35'),(17,9,1,7,24.90,174.30,'2026-01-29 17:30:26'),(18,10,1,1,24.90,24.90,'2026-01-29 17:34:46'),(19,11,2,1,19.99,19.99,'2026-01-30 16:53:00'),(20,11,1,1,24.90,24.90,'2026-01-30 16:53:00'),(21,12,1,2,24.90,49.80,'2026-01-30 19:13:24'),(22,13,1,2,24.90,49.80,'2026-01-30 19:13:44'),(23,14,1,1,24.90,24.90,'2026-01-30 20:28:04'),(24,14,2,1,19.99,19.99,'2026-01-30 20:28:04'),(25,15,1,1,24.90,24.90,'2026-01-30 20:33:55'),(26,16,1,1,24.90,24.90,'2026-01-30 20:43:57'),(27,17,1,1,24.90,24.90,'2026-01-30 21:00:45'),(28,18,1,1,24.90,24.90,'2026-02-03 18:52:23'),(29,19,1,1,24.90,24.90,'2026-02-03 18:59:41'),(30,20,1,1,24.90,24.90,'2026-02-04 17:45:28'),(31,21,1,1,24.90,24.90,'2026-03-16 16:52:19'),(32,22,2,1,19.99,19.99,'2026-03-16 16:54:09'),(33,23,1,1,24.90,24.90,'2026-03-16 16:55:20'),(34,24,2,1,19.99,19.99,'2026-03-18 19:47:36'),(35,25,2,1,19.99,19.99,'2026-03-18 20:17:25'),(36,26,2,2,19.99,39.98,'2026-03-18 21:12:48'),(37,27,2,1,19.99,19.99,'2026-03-19 20:31:37'),(38,28,2,1,19.99,19.99,'2026-03-19 21:10:13'),(39,29,2,1,19.99,19.99,'2026-04-01 16:12:03'),(40,30,2,1,19.99,19.99,'2026-04-01 16:12:38'),(41,31,4,1,16.90,16.90,'2026-04-01 17:01:13'),(42,32,1,1,24.90,24.90,'2026-04-06 09:17:10'),(43,32,2,1,19.99,19.99,'2026-04-06 09:17:10'),(44,32,5,1,13.66,13.66,'2026-04-06 09:17:10'),(45,33,1,1,24.90,24.90,'2026-04-06 11:03:50'),(46,33,2,1,19.99,19.99,'2026-04-06 11:03:50'),(47,34,4,1,16.90,16.90,'2026-04-06 11:23:25'),(48,34,5,1,13.66,13.66,'2026-04-06 11:23:25'),(49,35,1,1,24.90,24.90,'2026-04-06 11:32:49'),(50,35,2,1,19.99,19.99,'2026-04-06 11:32:49'),(51,36,1,1,24.90,24.90,'2026-04-06 11:43:45'),(52,36,2,1,19.99,19.99,'2026-04-06 11:43:45'),(53,37,1,1,24.90,24.90,'2026-04-06 11:52:08'),(54,37,2,1,19.99,19.99,'2026-04-06 11:52:08'),(55,38,1,1,24.90,24.90,'2026-04-06 12:05:06'),(56,38,2,1,19.99,19.99,'2026-04-06 12:05:06'),(57,39,4,1,16.90,16.90,'2026-04-06 12:12:24'),(58,39,5,1,13.66,13.66,'2026-04-06 12:12:24'),(59,40,4,1,16.90,16.90,'2026-04-06 12:15:34'),(60,40,5,1,13.66,13.66,'2026-04-06 12:15:34'),(61,41,1,1,24.90,24.90,'2026-04-07 12:11:20'),(62,41,2,1,19.99,19.99,'2026-04-07 12:11:20'),(63,42,8,1,14.99,14.99,'2026-04-07 12:26:21'),(64,43,2,1,19.99,19.99,'2026-04-07 12:34:14'),(65,44,1,1,24.90,24.90,'2026-04-07 12:36:37');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_code` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `user_id` int NOT NULL,
  `idempotency_key` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'PENDING',
  `payment_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'UNPAID',
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `shipping_full_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `shipping_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `shipping_city` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `shipping_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_order_code` (`order_code`),
  UNIQUE KEY `uq_orders_user_idempotency` (`user_id`,`idempotency_key`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_created_at` (`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'GM-000001',1,NULL,35.50,'PENDING','UNPAID',NULL,'2025-11-24 17:32:17','2026-01-20 17:19:52',NULL,NULL,NULL,NULL),(2,'GM-000002',1,NULL,35.50,'PENDING','UNPAID',NULL,'2025-11-25 14:45:28','2026-01-20 17:19:52',NULL,NULL,NULL,NULL),(3,'GM-000003',1,NULL,35.50,'PENDING','UNPAID',NULL,'2025-11-25 17:02:52','2026-01-20 17:19:52',NULL,NULL,NULL,NULL),(4,'GM-000004',1,NULL,44.89,'PENDING','UNPAID',NULL,'2025-12-22 17:00:41','2026-01-20 17:19:52',NULL,NULL,NULL,NULL),(5,'GM-000005',6,NULL,44.89,'PENDING','UNPAID',NULL,'2026-01-20 16:36:11','2026-01-20 17:19:52',NULL,NULL,NULL,NULL),(6,'GM-000006',1,'test-123',44.89,'PENDING','UNPAID',NULL,'2026-01-23 17:41:36','2026-01-23 17:41:36',NULL,NULL,NULL,NULL),(7,'GM-000007',1,'test-999',44.89,'PENDING','UNPAID',NULL,'2026-01-23 17:46:01','2026-01-23 17:46:01',NULL,NULL,NULL,NULL),(8,'GM-000008',1,'fixed-test-123',44.89,'PENDING','UNPAID',NULL,'2026-01-23 17:48:35','2026-01-23 17:48:35',NULL,NULL,NULL,NULL),(9,'GM-000009',7,NULL,174.30,'PENDING','UNPAID',NULL,'2026-01-29 17:30:26','2026-01-29 17:30:26',NULL,NULL,NULL,NULL),(10,'GM-000010',7,NULL,24.90,'PENDING','UNPAID',NULL,'2026-01-29 17:34:46','2026-01-29 17:34:46',NULL,NULL,NULL,NULL),(11,'GM-000011',7,'11d1f195-3c7e-4e39-8f0c-70a25e9fd397',44.89,'PENDING','UNPAID',NULL,'2026-01-30 16:53:00','2026-01-30 16:53:00',NULL,NULL,NULL,NULL),(12,'GM-000012',7,'160dfdec-1824-4afd-83ff-98f1fe26abcd',49.80,'PENDING','UNPAID',NULL,'2026-01-30 19:13:24','2026-01-30 19:13:24',NULL,NULL,NULL,NULL),(13,'GM-000013',7,'7e87b7d4-6ad5-4f94-a1d4-769493560bce',49.80,'PENDING','UNPAID',NULL,'2026-01-30 19:13:44','2026-01-30 19:13:44',NULL,NULL,NULL,NULL),(14,'GM-000014',7,'676ed7d3-58dd-4800-8450-3c0080937b8d',44.89,'PENDING','UNPAID',NULL,'2026-01-30 20:28:04','2026-01-30 20:28:04',NULL,NULL,NULL,NULL),(15,'GM-000015',7,'eeb95d59-87fc-4ded-868e-3fa634471a3a',24.90,'PENDING','UNPAID',NULL,'2026-01-30 20:33:55','2026-01-30 20:33:55',NULL,NULL,NULL,NULL),(16,'GM-000016',7,'b93eb9a0-f1a7-4501-a28e-321c6db5a39d',24.90,'PENDING','UNPAID',NULL,'2026-01-30 20:43:57','2026-01-30 20:43:57','aymen laayouni','Via Don Ramiro Tonani, 8','Parma','jh'),(17,'GM-000017',7,'0d4b7ec7-61ed-4c5f-966f-baf1a2d05a53',24.90,'PENDING','UNPAID',NULL,'2026-01-30 21:00:45','2026-01-30 21:00:45','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(18,'GM-000018',7,'62df2e90-793a-4042-8d70-3ed994d02012',24.90,'PENDING','UNPAID',NULL,'2026-02-03 18:52:23','2026-02-03 18:52:23',NULL,NULL,NULL,NULL),(19,'GM-000019',7,'ec896dc6-84cf-4a74-8d2c-9dcebc420260',24.90,'PENDING','UNPAID',NULL,'2026-02-03 18:59:41','2026-02-03 18:59:41',NULL,NULL,NULL,NULL),(20,'GM-000020',7,'ba4f164e-4fb3-45f4-966d-ff30854c3b5d',24.90,'PENDING','UNPAID',NULL,'2026-02-04 17:45:28','2026-02-04 17:45:28',NULL,NULL,NULL,NULL),(21,'GM-000021',1,'ba2afdc1-0437-4a90-ba0e-2c7eeddff644',24.90,'PENDING','UNPAID',NULL,'2026-03-16 16:52:19','2026-03-16 16:52:19','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(22,'GM-000022',7,'abe4c6cf-7f6a-4b50-ba34-be2331b6fc2d',19.99,'PENDING','UNPAID',NULL,'2026-03-16 16:54:09','2026-03-16 16:54:09','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(23,'GM-000023',7,'d9b589c8-d3f2-44d7-b98e-2fb5529eb9ff',24.90,'PENDING','UNPAID',NULL,'2026-03-16 16:55:20','2026-03-16 16:55:20','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(24,'GM-000024',7,'7c0281e6-aa22-4649-9120-9af2d9e90467',19.99,'PENDING','UNPAID',NULL,'2026-03-18 19:47:36','2026-03-18 19:47:36','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(25,'GM-000025',7,'3edf06e4-80d6-4ad0-bb2b-5dad64f5dd38',19.99,'PENDING','UNPAID',NULL,'2026-03-18 20:17:25','2026-03-18 20:17:25','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(26,'GM-000026',7,'de91b54b-0704-4aaf-b9fb-c383912c2df7',39.98,'CONFIRMED','PAID','2026-03-18 21:13:27','2026-03-18 21:12:48','2026-03-18 21:13:27','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(27,'GM-000027',7,'37bd9d70-bbde-4767-bf86-502035a0f736',19.99,'PENDING','UNPAID',NULL,'2026-03-19 20:31:37','2026-03-19 20:31:37','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(28,'GM-000028',7,'8e61b153-bde5-4c6d-a7e8-69e2690a5628',19.99,'DELIVERED','PAID','2026-03-19 21:10:42','2026-03-19 21:10:13','2026-03-23 11:36:12','aymen laayouni','Via Don Ramiro Tonani, 8','Parma',NULL),(29,'GM-000029',7,'d5b18cf2-b4e2-4804-b42c-7643736ff6ab',19.99,'PENDING','UNPAID',NULL,'2026-04-01 16:12:03','2026-04-01 16:12:03','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(30,'GM-000030',7,'f851d46d-ae6f-49cb-ab95-b2faa86c269e',19.99,'PENDING','UNPAID',NULL,'2026-04-01 16:12:38','2026-04-01 16:12:38','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(31,'GM-000031',7,'f2b429ad-30d5-455b-8dcd-e1ead9641997',16.90,'PENDING','UNPAID',NULL,'2026-04-01 17:01:13','2026-04-01 17:01:13','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(32,'GM-000032',7,'1b86bef1-508e-4887-9a69-a14d9eefc08d',58.55,'PENDING','UNPAID',NULL,'2026-04-06 09:17:10','2026-04-06 09:17:10','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(33,'GM-000033',1,'8e1dc924-2481-4008-b5cc-515d0b221cad',44.89,'PENDING','UNPAID',NULL,'2026-04-06 11:03:50','2026-04-06 11:03:50','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(34,'GM-000034',1,'1b3ce9f5-cfe8-4a55-a23a-bde647c59eb2',30.56,'PENDING','UNPAID',NULL,'2026-04-06 11:23:25','2026-04-06 11:23:25','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(35,'GM-000035',1,'9d3fa67f-2e35-47d6-87e1-31d2cdbad1b9',44.89,'PENDING','UNPAID',NULL,'2026-04-06 11:32:49','2026-04-06 11:32:49','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(36,'GM-000036',1,'af8a0a6e-5b83-412a-a1f5-8c905bd65083',44.89,'PENDING','UNPAID',NULL,'2026-04-06 11:43:45','2026-04-06 11:43:45','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(37,'GM-000037',1,'5d27ed16-f891-4657-9d51-95f2c7278d4f',44.89,'PENDING','UNPAID',NULL,'2026-04-06 11:52:08','2026-04-06 11:52:08','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(38,'GM-000038',1,'b7b101ac-1889-49f9-b8f3-8688e59e1d3e',44.89,'PENDING','UNPAID',NULL,'2026-04-06 12:05:06','2026-04-06 12:05:06','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(39,'GM-000039',1,'c9918f67-3a8d-4ce3-ab2b-702544a33371',30.56,'PENDING','UNPAID',NULL,'2026-04-06 12:12:24','2026-04-06 12:12:24','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(40,'GM-000040',1,'6d47b99e-aaf4-4f94-ad39-94175948bc1d',30.56,'PENDING','UNPAID',NULL,'2026-04-06 12:15:34','2026-04-06 12:15:34','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(41,'GM-000041',1,'87e30953-19ae-4d65-a5cb-fe42eb44df1b',44.89,'PENDING','UNPAID',NULL,'2026-04-07 12:11:20','2026-04-07 12:11:20','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(42,'GM-000042',1,'6dae82bd-61bf-45ae-9aaa-c7c0a1eb0132',14.99,'PENDING','UNPAID',NULL,'2026-04-07 12:26:21','2026-04-07 12:26:21','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(43,'GM-000043',1,'38ba487e-328e-4387-8d7e-9fa230c66891',19.99,'DELIVERED','PAID','2026-04-07 12:34:50','2026-04-07 12:34:14','2026-04-07 12:36:14','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL),(44,'GM-000044',1,'fc4eb92e-6a42-4042-8a1b-9b15f8f9bc5b',24.90,'DELIVERED','PAID','2026-04-07 12:37:10','2026-04-07 12:36:37','2026-04-07 12:37:42','Chaima Hafyene','Via Angela Ruggeri 2','Parma',NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `price` decimal(10,2) NOT NULL,
  `category` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `image_key` varchar(120) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'Relax Tea Box','Collection of relaxing teas',24.90,'Relax','tea-1.jpg',1,'2025-11-24 16:37:59','2026-03-25 11:46:30'),(2,'Vanilla Cashmere & Honey Bourbon Candle','A cozy scented candle collection',19.99,'Birthday/Relax','ambient-3.jpg',1,'2025-11-25 14:24:43','2026-03-25 14:39:26'),(3,'figorina di chayma il bhima','te la diamo come regalo quando spendi 50 euro',0.10,'relax',NULL,0,'2026-03-23 11:37:14','2026-04-08 18:32:44'),(4,'Botanical Reed Diffuser','Fresh forest scent for an elegant and calming touch',16.90,'Relax/Birthday','ambient-1.jpg',1,'2026-03-23 13:37:19','2026-03-25 11:49:28'),(5,'Bubble Candle','Bubble-shaped candle with a warm vanilla scent',13.66,'Relax/Birthday','ambient-2.jpg',1,'2026-03-23 13:40:35','2026-03-25 11:50:04'),(6,'Soy Candle','Vanilla-scented candle',9.90,'Relax/Birthday','ambient-4.jpg',1,'2026-03-23 13:41:43','2026-03-25 11:50:25'),(7,'Lavender Healing Candle','Soothing lavender-scented candle',9.90,'Relax/Birthday','ambient-5.jpg',1,'2026-03-23 13:43:25','2026-03-25 11:50:59'),(8,'Amber & Sandalwood Candle','A sophisticated candle with rich amber and sandalwood notes',14.99,'Relax/Birthday','ambient-6.jpg',1,'2026-03-23 13:44:21','2026-04-01 08:58:29'),(9,'Speckled Ceramic Mug','A minimalist speckled ceramic mug with a modern shape',13.99,'Birthday','cup-6.jpg',1,'2026-04-06 14:45:51','2026-04-06 14:45:51'),(10,'Heart Mug','A charming handmade-style mug with red heart details',7.99,'Birthday/Wedding','cup-1.jpg',1,'2026-04-06 14:46:34','2026-04-06 14:53:43'),(11,'Tea Cup with Saucer','An elegant blue stoneware tea cup with a matching saucer',11.99,'Birthday','cup-2.jpg',1,'2026-04-06 14:47:26','2026-04-06 14:47:26'),(12,'Cat-Shaped Ceramic Mug','A cute cat-shaped ceramic mug with a playful design',8.99,'Birthday','cup-3.jpg',1,'2026-04-06 14:48:36','2026-04-06 14:48:36'),(13,'Rustic Heart Mug','A rustic ceramic mug with a red heart accent',7.99,'Birthday','cup-4.jpg',1,'2026-04-06 14:49:19','2026-04-06 14:49:19'),(14,'Graduation LED Photo Plaque','Personalized acrylic LED plaque featuring a graduation photo, name, and school details',15.99,'Graduation','perso-1.jpg',1,'2026-04-06 14:52:05','2026-04-06 14:52:05'),(15,'Wedding Acrylic Plaque','An elegant acrylic plaque with custom names, date, and floral details',15.99,'Wedding','perso-2.jpg',1,'2026-04-06 14:53:05','2026-04-06 14:53:05'),(16,'Graduation Acrylic Message Plaque','A decorative acrylic plaque with a graduation message and elegant design',14.99,'Graduation','perso-3.jpg',1,'2026-04-06 14:54:30','2026-04-06 14:54:30'),(17,'Curl Treatment Mask & Scalp Serum Set','A nourishing hair care duo designed to define curls, support scalp care, and leave hair feeling healthier, softer, and refreshed',23.99,'Selfcare','selfcare-1.jpg',1,'2026-04-06 14:58:35','2026-04-06 14:58:35'),(18,'Nourishing Hair Oil & Serum Collection','A hair care set featuring nourishing oils and serums to hydrate, smooth, and enhance shine for a healthy-looking finish',31.99,'Selfcare/Relax','selfcare-2.jpg',1,'2026-04-06 14:59:27','2026-04-06 14:59:27'),(19,'Purifying Shampoo & Scalp Scrub Set','A cleansing hair care duo created to purify the scalp, remove buildup, and leave hair feeling fresh, clean, and revitalized',23.99,'Selfcare','selfcare-3.jpg',1,'2026-04-06 15:00:15','2026-04-06 15:00:15'),(20,'Gourmet Pantry Essentials Collection','An elegant selection of premium pantry staples, including maple syrup, wildflower honey, turmeric, and black lava salt, perfect for everyday use',34.99,'Birthday/Selfcare/Relax','selfcare-5.jpg',1,'2026-04-06 15:01:23','2026-04-06 15:01:23'),(21,'Wild Rose Handcrafted Soap','A gentle handcrafted soap enriched with rose clay and coconut milk',5.99,'Selfcare/Birthday','soap-1.jpg',1,'2026-04-06 15:03:30','2026-04-06 15:03:30'),(22,'Ginger & Lime Soap','A refreshing artisan goat milk soap with ginger and lime notes,',6.99,'Birthday/Selfcare','soap-4.jpg',1,'2026-04-06 15:05:48','2026-04-06 15:05:48'),(23,'Citrus & Sage Soap','An all-natural bar soap with fresh citrus and sage notes',4.99,'Selfcare','selfcare-2.jpg',1,'2026-04-06 15:06:40','2026-04-06 15:06:40'),(24,'Assam Tea Sachet Gift Set','A refined tea gift set featuring Assam tea sachets',6.99,'Relax','tea-4.jpg',1,'2026-04-06 15:18:42','2026-04-06 15:18:42'),(25,'Assorted Premium Tea Gift Box','An elegant tea collection with a variety of premium blends',19.99,'Relax/Birthday',NULL,1,'2026-04-06 15:19:32','2026-04-06 15:19:32'),(26,'Lemon Berry Blush Tea Gift Box','A charming tea gift box featuring Lemon Berry Blush tea and carefully selected accessories',24.99,'Relax/Birthday','tea-2.jpg',1,'2026-04-06 15:20:29','2026-04-06 15:20:29'),(27,'Fruit Tea Collection','A vibrant fruit tea collection with refreshing and exotic flavors: Orange with Hibiscus, Lychee with Peach & Passionfruit with Candied Papaya',11.99,'Relax/Birthday','tea-3.jpg',1,'2026-04-06 15:21:56','2026-04-06 15:21:56');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `role` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'USER',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Aymen','aymen@example.com','$2b$10$D4VdYtkEBjzUBAyf16nFwutxf6BqFZFItvqVM3GVaJLE/8hE0AzS.','2025-11-24 15:14:13','ADMIN'),(2,'Gateway User','gateway_user@example.com','$2b$10$A0qfvH8BBkhVJdLgsW3z6uAub68PF6srlCWguLdpdg6wNtfTHarMG','2025-11-25 14:03:41','USER'),(3,'New User','newuser@example.com','$2b$10$pCbQr/8ig6TieCyelulKPuujPrhC97k2I8/6vGcT2hLafmatWEk/O','2025-11-25 17:27:04','USER'),(4,'Test User','test.user@example.com','$2b$10$2lepmrvnHrOPIrw40UsdKuiD2dDfXbXtML3oWVWWWosje3EtgXkhq','2025-12-08 12:50:07','USER'),(5,'chayma','chayma.test@example.com','$2b$10$Yx7Eu4nCMHVRZ9Pn4inBk.YD03ZvcnbwcYGFEsIC.O7I6HEbMvq2.','2025-12-08 12:57:07','USER'),(6,'aymen','aymenlaayouni@example.com','$2b$10$SdFbBKLecmuE3l7PGKzz3OEF9YvP4hCQMbroaWFos1.tG4S9Cgu6C','2026-01-20 16:31:30','USER'),(7,'aymen','blabla123@example.com','$2b$10$Nr.qgv/OM9gEujE27dhv1.rGhGhFYDgFrX6nJpbLcjAt/VE/r7hJe','2026-01-29 17:29:44','USER'),(8,'user1','user.demo@example.com','$2b$10$weW7O4m.Ob/cc8hjqw8u3etn9dmyt3izLEEJHffLYKI/t.oYXNNWq','2026-03-23 12:09:43','USER'),(9,'admin1','admin.demo@example.com','$2b$10$e0fosoCA3SqVmxS4MBbWD.qGil4Uzz6T7TJoaMCB1pLVn5Goxa56G','2026-03-23 12:10:15','ADMIN');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-09 16:40:17
