-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               9.1.0 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.13.0.7147
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for police-personal-sys
CREATE DATABASE IF NOT EXISTS `police-personal-sys` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `police-personal-sys`;

-- Dumping structure for table police-personal-sys.activity_log
CREATE TABLE IF NOT EXISTS `activity_log` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `log_name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` bigint unsigned DEFAULT NULL,
  `causer_type` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `causer_id` bigint unsigned DEFAULT NULL,
  `properties` json DEFAULT NULL,
  `batch_uuid` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `subject` (`subject_type`,`subject_id`),
  KEY `causer` (`causer_type`,`causer_id`),
  KEY `activity_log_log_name_index` (`log_name`)
) ENGINE=MyISAM AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.activity_log: 152 rows
DELETE FROM `activity_log`;
/*!40000 ALTER TABLE `activity_log` DISABLE KEYS */;
INSERT INTO `activity_log` (`id`, `log_name`, `description`, `subject_type`, `event`, `subject_id`, `causer_type`, `causer_id`, `properties`, `batch_uuid`, `created_at`, `updated_at`) VALUES
	(1, 'default', 'created', 'App\\Models\\User', 'created', 2, 'App\\Models\\User', 1, '{"attributes": {"id": 2, "name": "smsm elsayed", "email": "test@example.com", "status": "active", "password": "$2y$12$rllJSHGTYR.lUiguMOHJbO8PxLrkxe9DN9JYz/CmyeY6RBIYNHQEi", "created_at": "2025-12-27T16:41:47.000000Z", "department": null, "updated_at": "2025-12-27T16:41:47.000000Z", "remember_token": null, "email_verified_at": null, "two_factor_secret": null, "two_factor_confirmed_at": null, "two_factor_recovery_codes": null}}', NULL, '2025-12-27 14:41:47', '2025-12-27 14:41:47'),
	(2, 'default', 'updated', 'App\\Models\\User', 'updated', 1, 'App\\Models\\User', 1, '{"old": {"password": "$2y$12$fuCJQIVfUUBFNg0VgSHMROeLEEFs4zvxM1NknPanFFW/IzTTN9ojy", "updated_at": "2025-12-07T01:08:21.000000Z"}, "attributes": {"password": "$2y$12$7I5YrRkPHIj2HU80A1kxzO2mcM.x9vDoCW92IKgxXb4RF0mnPA.Lq", "updated_at": "2025-12-27T19:09:01.000000Z"}}', NULL, '2025-12-27 17:09:01', '2025-12-27 17:09:01'),
	(3, 'default', 'updated', 'App\\Models\\User', 'updated', 1, 'App\\Models\\User', 1, '{"old": {"status": "active", "updated_at": "2025-12-27T19:09:01.000000Z"}, "attributes": {"status": "inactive", "updated_at": "2025-12-27T19:11:46.000000Z"}}', NULL, '2025-12-27 17:11:46', '2025-12-27 17:11:46'),
	(4, 'default', 'updated', 'App\\Models\\User', 'updated', 1, 'App\\Models\\User', 1, '{"old": {"status": "inactive", "updated_at": "2025-12-27T19:11:46.000000Z"}, "attributes": {"status": "active", "updated_at": "2025-12-27T19:11:51.000000Z"}}', NULL, '2025-12-27 17:11:51', '2025-12-27 17:11:51'),
	(5, 'default', 'created', 'App\\Models\\Personnel', 'created', 1, 'App\\Models\\User', 1, '{"attributes": {"id": 1, "name": "محمود مدحت فاروق", "image": null, "gender": "male", "phone1": null, "phone2": null, "rank_id": null, "religion": "muslim", "hire_date": null, "job_notes": null, "birth_date": null, "blood_type": null, "created_at": "2025-12-27T19:50:53.000000Z", "updated_at": "2025-12-27T19:50:53.000000Z", "birth_place": null, "mother_name": null, "national_id": null, "batch_number": null, "assigned_work": null, "department_id": 1, "id_card_image": null, "police_number": null, "children_count": 0, "governorate_id": null, "marital_status": "single", "first_extension": false, "seniority_order": null, "detailed_address": null, "insurance_number": null, "second_extension": false, "military_trustees": false, "sub_department_id": null, "trustees_appointment": null, "trustees_batch_number": null, "trustees_first_extension": false, "trustees_seniority_order": null, "officer_candidate_nominee": false, "seniority_graduation_year": null, "trustees_second_extension": false, "confirmation_decision_date": null, "seniority_additional_field": null, "trustees_confirmation_date": null, "confirmation_date_after_extension": null, "trustees_seniority_graduation_year": null, "trustees_seniority_additional_field": null, "trustees_confirmation_after_extension": null}}', NULL, '2025-12-27 17:50:53', '2025-12-27 17:50:53'),
	(6, 'default', 'created', 'App\\Models\\Personnel', 'created', 2, 'App\\Models\\User', 1, '{"attributes": {"id": 2, "name": "علي عمر سيد", "image": null, "gender": "male", "phone1": null, "phone2": null, "rank_id": null, "religion": "muslim", "hire_date": null, "job_notes": null, "birth_date": null, "blood_type": null, "created_at": "2025-12-27T19:51:24.000000Z", "updated_at": "2025-12-27T19:51:24.000000Z", "birth_place": null, "mother_name": null, "national_id": null, "batch_number": null, "assigned_work": null, "department_id": 1, "id_card_image": null, "police_number": null, "children_count": 0, "governorate_id": null, "marital_status": "single", "first_extension": false, "seniority_order": null, "detailed_address": null, "insurance_number": null, "second_extension": false, "military_trustees": false, "sub_department_id": null, "trustees_appointment": null, "trustees_batch_number": null, "trustees_first_extension": false, "trustees_seniority_order": null, "officer_candidate_nominee": false, "seniority_graduation_year": null, "trustees_second_extension": false, "confirmation_decision_date": null, "seniority_additional_field": null, "trustees_confirmation_date": null, "confirmation_date_after_extension": null, "trustees_seniority_graduation_year": null, "trustees_seniority_additional_field": null, "trustees_confirmation_after_extension": null}}', NULL, '2025-12-27 17:51:24', '2025-12-27 17:51:24'),
	(7, 'default', 'updated', 'App\\Models\\Personnel', 'updated', 2, 'App\\Models\\User', 1, '{"old": {"rank_id": null, "updated_at": "2025-12-27T19:51:24.000000Z"}, "attributes": {"rank_id": 3, "updated_at": "2025-12-27T20:06:30.000000Z"}}', NULL, '2025-12-27 18:06:30', '2025-12-27 18:06:30'),
	(8, 'default', 'created', 'App\\Models\\Personnel', 'created', 3, 'App\\Models\\User', 1, '{"attributes": {"id": 3, "name": ";.;;jlnln", "image": null, "gender": "male", "phone1": null, "phone2": null, "rank_id": null, "religion": "muslim", "hire_date": null, "job_notes": null, "birth_date": null, "blood_type": null, "created_at": "2025-12-27T20:08:27.000000Z", "updated_at": "2025-12-27T20:08:27.000000Z", "birth_place": null, "mother_name": null, "national_id": null, "batch_number": null, "assigned_work": null, "department_id": 1, "id_card_image": null, "police_number": null, "children_count": 0, "governorate_id": null, "marital_status": "single", "first_extension": false, "seniority_order": null, "detailed_address": null, "insurance_number": null, "second_extension": false, "military_trustees": false, "sub_department_id": null, "trustees_appointment": null, "trustees_batch_number": null, "trustees_first_extension": false, "trustees_seniority_order": null, "officer_candidate_nominee": false, "seniority_graduation_year": null, "trustees_second_extension": false, "confirmation_decision_date": null, "seniority_additional_field": null, "trustees_confirmation_date": null, "confirmation_date_after_extension": null, "trustees_seniority_graduation_year": null, "trustees_seniority_additional_field": null, "trustees_confirmation_after_extension": null}}', NULL, '2025-12-27 18:08:27', '2025-12-27 18:08:27'),
	(9, 'default', 'deleted', 'App\\Models\\Personnel', 'deleted', 3, 'App\\Models\\User', 1, '{"old": {"id": 3, "name": ";.;;jlnln", "image": null, "gender": "male", "phone1": null, "phone2": null, "rank_id": null, "religion": "muslim", "hire_date": null, "job_notes": null, "birth_date": null, "blood_type": null, "created_at": "2025-12-27T20:08:27.000000Z", "updated_at": "2025-12-27T20:08:27.000000Z", "birth_place": null, "mother_name": null, "national_id": null, "batch_number": null, "assigned_work": null, "department_id": 1, "id_card_image": null, "police_number": null, "children_count": 0, "governorate_id": null, "marital_status": "single", "first_extension": false, "seniority_order": null, "detailed_address": null, "insurance_number": null, "second_extension": false, "military_trustees": false, "sub_department_id": null, "trustees_appointment": null, "trustees_batch_number": null, "trustees_first_extension": false, "trustees_seniority_order": null, "officer_candidate_nominee": false, "seniority_graduation_year": null, "trustees_second_extension": false, "confirmation_decision_date": null, "seniority_additional_field": null, "trustees_confirmation_date": null, "confirmation_date_after_extension": null, "trustees_seniority_graduation_year": null, "trustees_seniority_additional_field": null, "trustees_confirmation_after_extension": null}}', NULL, '2025-12-27 18:08:33', '2025-12-27 18:08:33'),
	(10, 'default', 'updated', 'App\\Models\\Personnel', 'updated', 2, 'App\\Models\\User', 1, '{"old": {"rank_id": 3, "updated_at": "2025-12-27T20:06:30.000000Z"}, "attributes": {"rank_id": 6, "updated_at": "2025-12-27T20:19:10.000000Z"}}', NULL, '2025-12-27 18:19:10', '2025-12-27 18:19:10'),
	(11, 'default', 'created', 'App\\Models\\LedgerEntry', 'created', 1, 'App\\Models\\User', 1, '{"attributes": {"id": 1, "ledger_id": "bonuses-register-ledger", "person_id": 2, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "serial_number": 1}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(12, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 1, 'App\\Models\\User', 1, '{"attributes": {"id": 1, "entry_id": 1, "field_id": 801, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "امين شرطة ثالث", "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(13, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 2, 'App\\Models\\User', 1, '{"attributes": {"id": 2, "entry_id": 1, "field_id": 802, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(14, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 3, 'App\\Models\\User', 1, '{"attributes": {"id": 3, "entry_id": 1, "field_id": 803, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "علي عمر سيد", "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(15, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 4, 'App\\Models\\User', 1, '{"attributes": {"id": 4, "entry_id": 1, "field_id": 804, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(16, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 5, 'App\\Models\\User', 1, '{"attributes": {"id": 5, "entry_id": 1, "field_id": 805, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(17, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 6, 'App\\Models\\User', 1, '{"attributes": {"id": 6, "entry_id": 1, "field_id": 806, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(18, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 7, 'App\\Models\\User', 1, '{"attributes": {"id": 7, "entry_id": 1, "field_id": 807, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(19, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 8, 'App\\Models\\User', 1, '{"attributes": {"id": 8, "entry_id": 1, "field_id": 808, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "الإدارة العامة لتدريب قوات الامن", "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(20, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 9, 'App\\Models\\User', 1, '{"attributes": {"id": 9, "entry_id": 1, "field_id": 809, "created_at": "2025-12-27T20:21:25.000000Z", "updated_at": "2025-12-27T20:21:25.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(21, 'default', 'created', 'App\\Models\\LedgerEntry', 'created', 2, 'App\\Models\\User', 1, '{"attributes": {"id": 2, "ledger_id": "absent-personnel-ledger", "person_id": 2, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "serial_number": 1}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(22, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 10, 'App\\Models\\User', 1, '{"attributes": {"id": 10, "entry_id": 2, "field_id": 825, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "امين شرطة ثالث", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(23, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 11, 'App\\Models\\User', 1, '{"attributes": {"id": 11, "entry_id": 2, "field_id": 826, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(24, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 12, 'App\\Models\\User', 1, '{"attributes": {"id": 12, "entry_id": 2, "field_id": 827, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "علي عمر سيد", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(25, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 13, 'App\\Models\\User', 1, '{"attributes": {"id": 13, "entry_id": 2, "field_id": 828, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "الإدارة العامة لتدريب قوات الامن", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(26, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 14, 'App\\Models\\User', 1, '{"attributes": {"id": 14, "entry_id": 2, "field_id": 829, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(27, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 15, 'App\\Models\\User', 1, '{"attributes": {"id": 15, "entry_id": 2, "field_id": 830, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(28, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 16, 'App\\Models\\User', 1, '{"attributes": {"id": 16, "entry_id": 2, "field_id": 831, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "وةمظطك", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(29, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 17, 'App\\Models\\User', 1, '{"attributes": {"id": 17, "entry_id": 2, "field_id": 832, "created_at": "2025-12-27T20:29:20.000000Z", "updated_at": "2025-12-27T20:29:20.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(30, 'default', 'created', 'App\\Models\\LedgerEntry', 'created', 3, 'App\\Models\\User', 1, '{"attributes": {"id": 3, "ledger_id": "additional-salaries-ledger", "person_id": 2, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "serial_number": 1}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(31, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 18, 'App\\Models\\User', 1, '{"attributes": {"id": 18, "entry_id": 3, "field_id": 1201, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "امين شرطة ثالث", "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(32, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 19, 'App\\Models\\User', 1, '{"attributes": {"id": 19, "entry_id": 3, "field_id": 1202, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(33, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 20, 'App\\Models\\User', 1, '{"attributes": {"id": 20, "entry_id": 3, "field_id": 1203, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "علي عمر سيد", "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(34, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 21, 'App\\Models\\User', 1, '{"attributes": {"id": 21, "entry_id": 3, "field_id": 1204, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "نننكم", "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(35, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 22, 'App\\Models\\User', 1, '{"attributes": {"id": 22, "entry_id": 3, "field_id": 1205, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(36, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 23, 'App\\Models\\User', 1, '{"attributes": {"id": 23, "entry_id": 3, "field_id": 1206, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(37, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 24, 'App\\Models\\User', 1, '{"attributes": {"id": 24, "entry_id": 3, "field_id": 1207, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": "-4.0000", "value_string": null, "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(38, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 25, 'App\\Models\\User', 1, '{"attributes": {"id": 25, "entry_id": 3, "field_id": 1208, "created_at": "2025-12-27T20:38:23.000000Z", "updated_at": "2025-12-27T20:38:23.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(39, 'default', 'updated', 'App\\Models\\Personnel', 'updated', 2, 'App\\Models\\User', 1, '{"old": {"updated_at": "2025-12-27T20:19:10.000000Z", "sub_department_id": null}, "attributes": {"updated_at": "2025-12-27T20:59:23.000000Z", "sub_department_id": 2}}', NULL, '2025-12-27 18:59:23', '2025-12-27 18:59:23'),
	(40, 'default', 'updated', 'App\\Models\\User', 'updated', 1, 'App\\Models\\User', 1, '{"old": {"password": "$2y$12$7I5YrRkPHIj2HU80A1kxzO2mcM.x9vDoCW92IKgxXb4RF0mnPA.Lq", "updated_at": "2025-12-27T19:11:51.000000Z"}, "attributes": {"password": "$2y$12$CK2XBhbzuK79G4duPQxele9lMwuw.Xam.F7W2N7.CHSO9EL2cQ1JW", "updated_at": "2025-12-27T21:58:52.000000Z"}}', NULL, '2025-12-27 19:58:52', '2025-12-27 19:58:52'),
	(41, 'default', 'updated', 'App\\Models\\User', 'updated', 1, 'App\\Models\\User', 1, '{"old": {"remember_token": "85yC9yVVmBkq380S1i9Cn9IWB1A3AIJ5I8Ddwp4fGY2I3YSGphUrbRLF2gcT"}, "attributes": {"remember_token": "J3g2bA1VghMTE2zzGYgDRxdAeXTyFs8UErMVlQSdGwcn1wZWT9U2nKTQlocr"}}', NULL, '2025-12-27 20:01:27', '2025-12-27 20:01:27'),
	(42, 'default', 'updated', 'App\\Models\\Personnel', 'updated', 2, 'App\\Models\\User', 1, '{"old": {"hire_date": null, "updated_at": "2025-12-27T20:59:23.000000Z"}, "attributes": {"hire_date": "2004-12-28T00:00:00.000000Z", "updated_at": "2025-12-28T08:08:08.000000Z"}}', NULL, '2025-12-28 06:08:08', '2025-12-28 06:08:08'),
	(43, 'default', 'created', 'App\\Models\\LedgerEntry', 'created', 4, 'App\\Models\\User', 1, '{"attributes": {"id": 4, "ledger_id": "external-departments-transfers-ledger", "person_id": 1, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "serial_number": 1}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(44, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 26, 'App\\Models\\User', 1, '{"attributes": {"id": 26, "entry_id": 4, "field_id": 1017, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(45, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 27, 'App\\Models\\User', 1, '{"attributes": {"id": 27, "entry_id": 4, "field_id": 1018, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "محمود مدحت فاروق", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(46, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 28, 'App\\Models\\User', 1, '{"attributes": {"id": 28, "entry_id": 4, "field_id": 1019, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(47, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 29, 'App\\Models\\User', 1, '{"attributes": {"id": 29, "entry_id": 4, "field_id": 1020, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(48, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 30, 'App\\Models\\User', 1, '{"attributes": {"id": 30, "entry_id": 4, "field_id": 1021, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "2025", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(49, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 31, 'App\\Models\\User', 1, '{"attributes": {"id": 31, "entry_id": 4, "field_id": 1022, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "لايوجد", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(50, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 32, 'App\\Models\\User', 1, '{"attributes": {"id": 32, "entry_id": 4, "field_id": 1023, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": null, "value_json": null, "value_number": null, "value_string": "مديرية امن الجيزة", "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(51, 'default', 'created', 'App\\Models\\LedgerEntryValue', 'created', 33, 'App\\Models\\User', 1, '{"attributes": {"id": 33, "entry_id": 4, "field_id": 1024, "created_at": "2025-12-28T08:29:04.000000Z", "updated_at": "2025-12-28T08:29:04.000000Z", "value_date": "2025-12-28", "value_json": null, "value_number": null, "value_string": null, "value_boolean": null}}', NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04');
/*!40000 ALTER TABLE `activity_log` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.cache
CREATE TABLE IF NOT EXISTS `cache` (
  `key` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.cache: 24 rows
DELETE FROM `cache`;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
	('laravel-cache-cbf3c4de53937748ab805909d9dbb0d5', 'i:1;', 1766907945),
	('laravel-cache-cbf3c4de53937748ab805909d9dbb0d5:timer', 'i:1766907945;', 1766907945),
	('laravel-cache-spatie.permission.cache', 'a:3:{s:5:"alias";a:6:{s:1:"a";s:2:"id";s:1:"b";s:4:"name";s:1:"c";s:12:"display_name";s:1:"d";s:10:"guard_name";s:1:"r";s:5:"roles";s:1:"l";s:11:"description";}s:11:"permissions";a:41:{i:0;a:5:{s:1:"a";i:1;s:1:"b";s:14:"view-dashboard";s:1:"c";s:28:"عرض لوحة التحكم";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:1;a:5:{s:1:"a";i:2;s:1:"b";s:18:"view-rank-overview";s:1:"c";s:46:"عرض نظرة عامة على الدرجات";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:2;a:5:{s:1:"a";i:3;s:1:"b";s:24:"view-department-overview";s:1:"c";s:46:"عرض نظرة عامة على الأقسام";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:3;a:5:{s:1:"a";i:4;s:1:"b";s:12:"manage-ranks";s:1:"c";s:25:"إدارة الدرجات";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:4;a:5:{s:1:"a";i:5;s:1:"b";s:18:"manage-departments";s:1:"c";s:25:"إدارة الأقسام";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:5;a:5:{s:1:"a";i:6;s:1:"b";s:13:"add-personnel";s:1:"c";s:17:"إضافة فرد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:6;a:5:{s:1:"a";i:7;s:1:"b";s:14:"view-personnel";s:1:"c";s:21:"عرض الأفراد";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:7;a:5:{s:1:"a";i:8;s:1:"b";s:14:"edit-personnel";s:1:"c";s:38:"تعديل بيانات الأفراد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:8;a:5:{s:1:"a";i:9;s:1:"b";s:16:"delete-personnel";s:1:"c";s:21:"حذف الأفراد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:9;a:5:{s:1:"a";i:10;s:1:"b";s:22:"view-personnel-details";s:1:"c";s:53:"عرض التفاصيل الكاملة للأفراد";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:10;a:5:{s:1:"a";i:11;s:1:"b";s:16:"search-personnel";s:1:"c";s:30:"البحث في الأفراد";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:11;a:5:{s:1:"a";i:12;s:1:"b";s:19:"view-person-records";s:1:"c";s:32:"عرض سجلات الأفراد";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:12;a:5:{s:1:"a";i:13;s:1:"b";s:18:"add-person-records";s:1:"c";s:36:"إضافة سجلات الأفراد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:13;a:5:{s:1:"a";i:14;s:1:"b";s:19:"edit-person-records";s:1:"c";s:36:"تعديل سجلات الأفراد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:14;a:5:{s:1:"a";i:15;s:1:"b";s:21:"delete-person-records";s:1:"c";s:32:"حذف سجلات الأفراد";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:15;a:5:{s:1:"a";i:16;s:1:"b";s:16:"view-attachments";s:1:"c";s:23:"عرض المرفقات";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:16;a:5:{s:1:"a";i:17;s:1:"b";s:20:"download-attachments";s:1:"c";s:27:"تحميل المرفقات";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:17;a:5:{s:1:"a";i:18;s:1:"b";s:18:"delete-attachments";s:1:"c";s:23:"حذف المرفقات";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:18;a:5:{s:1:"a";i:19;s:1:"b";s:12:"view-ledgers";s:1:"c";s:21:"عرض الدفاتر";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:19;a:5:{s:1:"a";i:20;s:1:"b";s:19:"view-ledger-entries";s:1:"c";s:30:"عرض قيود الدفاتر";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:20;a:5:{s:1:"a";i:21;s:1:"b";s:18:"add-ledger-entries";s:1:"c";s:34:"إضافة قيود الدفاتر";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:21;a:5:{s:1:"a";i:22;s:1:"b";s:19:"edit-ledger-entries";s:1:"c";s:34:"تعديل قيود الدفاتر";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:22;a:5:{s:1:"a";i:23;s:1:"b";s:21:"delete-ledger-entries";s:1:"c";s:30:"حذف قيود الدفاتر";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:23;a:5:{s:1:"a";i:24;s:1:"b";s:12:"view-reports";s:1:"c";s:23:"عرض التقارير";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:24;a:5:{s:1:"a";i:25;s:1:"b";s:16:"generate-reports";s:1:"c";s:27:"إنشاء التقارير";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:25;a:5:{s:1:"a";i:26;s:1:"b";s:13:"print-reports";s:1:"c";s:27:"طباعة التقارير";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:26;a:5:{s:1:"a";i:27;s:1:"b";s:11:"export-data";s:1:"c";s:27:"تصدير البيانات";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:27;a:5:{s:1:"a";i:28;s:1:"b";s:18:"view-activity-logs";s:1:"c";s:30:"عرض سجلات النشاط";s:1:"d";s:3:"web";s:1:"r";a:2:{i:0;i:1;i:1;i:2;}}i:28;a:5:{s:1:"a";i:29;s:1:"b";s:20:"filter-activity-logs";s:1:"c";s:34:"تصفية سجلات النشاط";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:29;a:5:{s:1:"a";i:30;s:1:"b";s:10:"view-users";s:1:"c";s:27:"عرض المستخدمين";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:30;a:5:{s:1:"a";i:31;s:1:"b";s:9:"add-users";s:1:"c";s:27:"إضافة مستخدمين";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:31;a:5:{s:1:"a";i:32;s:1:"b";s:10:"edit-users";s:1:"c";s:31:"تعديل المستخدمين";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:32;a:5:{s:1:"a";i:33;s:1:"b";s:12:"delete-users";s:1:"c";s:27:"حذف المستخدمين";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:33;a:5:{s:1:"a";i:34;s:1:"b";s:18:"toggle-user-status";s:1:"c";s:42:"تفعيل/تعطيل المستخدمين";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:34;a:5:{s:1:"a";i:35;s:1:"b";s:10:"view-roles";s:1:"c";s:21:"عرض الأدوار";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:35;a:5:{s:1:"a";i:36;s:1:"b";s:9:"add-roles";s:1:"c";s:21:"إضافة أدوار";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:36;a:5:{s:1:"a";i:37;s:1:"b";s:10:"edit-roles";s:1:"c";s:25:"تعديل الأدوار";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:37;a:5:{s:1:"a";i:38;s:1:"b";s:12:"delete-roles";s:1:"c";s:21:"حذف الأدوار";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:38;a:5:{s:1:"a";i:39;s:1:"b";s:18:"assign-permissions";s:1:"c";s:29:"تعيين الصلاحيات";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:39;a:5:{s:1:"a";i:40;s:1:"b";s:15:"system-settings";s:1:"c";s:27:"إعدادات النظام";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}i:40;a:5:{s:1:"a";i:41;s:1:"b";s:13:"manage-backup";s:1:"c";s:40:"إدارة النسخ الاحتياطي";s:1:"d";s:3:"web";s:1:"r";a:1:{i:0;i:1;}}}s:5:"roles";a:2:{i:0;a:5:{s:1:"a";i:1;s:1:"b";s:7:"officer";s:1:"c";s:8:"ضابط";s:1:"d";s:3:"web";s:1:"l";N;}i:1;a:5:{s:1:"a";i:2;s:1:"b";s:7:"soldier";s:1:"c";s:10:"عسكري";s:1:"d";s:3:"web";s:1:"l";N;}}}', 1766960279);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.cache_locks
CREATE TABLE IF NOT EXISTS `cache_locks` (
  `key` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.cache_locks: 0 rows
DELETE FROM `cache_locks`;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.departments
CREATE TABLE IF NOT EXISTS `departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `default` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.departments: 1 rows
DELETE FROM `departments`;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` (`id`, `name`, `default`, `created_at`, `updated_at`) VALUES
	(1, 'الإدارة العامة لتدريب قوات الامن', 1, '2025-11-29 21:57:38', '2025-11-29 21:57:38');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.failed_jobs
CREATE TABLE IF NOT EXISTS `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.failed_jobs: 0 rows
DELETE FROM `failed_jobs`;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.governates
CREATE TABLE IF NOT EXISTS `governates` (
  `id` int NOT NULL,
  `governate_name` varchar(256) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table police-personal-sys.governates: 30 rows
DELETE FROM `governates`;
/*!40000 ALTER TABLE `governates` DISABLE KEYS */;
INSERT INTO `governates` (`id`, `governate_name`) VALUES
	(1, 'القاهرة'),
	(2, 'الجيزة'),
	(3, 'الاسكندرية'),
	(4, 'الدقهلية'),
	(5, 'البحر الاحمر'),
	(6, 'البحيرة'),
	(7, 'الفيوم'),
	(8, 'الغربية'),
	(9, 'الاسماعيلية'),
	(10, 'المنوفية'),
	(11, 'المنيا'),
	(12, 'القليوبية'),
	(13, 'الوادى الجديد'),
	(14, 'السويس'),
	(15, 'اسوان'),
	(16, 'اسيوط'),
	(17, 'بني سويف'),
	(18, 'بورسعيد'),
	(19, 'دمياط'),
	(20, 'الشرقية'),
	(21, 'جنوب سيناء'),
	(22, 'كفر الشيخ'),
	(23, 'مطروح'),
	(24, 'الاقصر'),
	(25, 'قنا'),
	(26, 'شمال سيناء'),
	(27, 'سوهاج'),
	(28, 'لم يتم تحديد محافظة بعد'),
	(29, 'الساحل الشمالى'),
	(30, 'شرم الشيخ');
/*!40000 ALTER TABLE `governates` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.job_batches
CREATE TABLE IF NOT EXISTS `job_batches` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.job_batches: 0 rows
DELETE FROM `job_batches`;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.jobs
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.jobs: 0 rows
DELETE FROM `jobs`;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.ledger_definitions
CREATE TABLE IF NOT EXISTS `ledger_definitions` (
  `id` varchar(191) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.ledger_definitions: 69 rows
DELETE FROM `ledger_definitions`;
/*!40000 ALTER TABLE `ledger_definitions` DISABLE KEYS */;
INSERT INTO `ledger_definitions` (`id`, `name`, `category`, `description`, `created_at`, `updated_at`) VALUES
	('absent-personnel-ledger', 'دفتر قيد الأفــــــراد المنقطعين عن العمل', 'الانقطاع عن العمل', 'تسجيل ومتابعة الأفراد المنقطعين عن العمل.', '2025-12-27 14:20:49', '2025-12-27 14:20:49'),
	('additional-salaries-ledger', 'دفتر قيد الرواتب الإضافية', 'الرواتب', 'تسجيل ومتابعة الرواتب الإضافية للأفراد.', '2025-12-27 14:20:49', '2025-12-27 14:20:49'),
	('alimony-ledger', 'دفتر النفقة الشرعية', 'النفقات', 'تسجيل ومتابعة النفقات الشرعية الصادرة للأفراد مع بيانات الأحكام والمستحقين.', '2025-12-27 14:20:49', '2025-12-27 14:20:49'),
	('annual-leave-ledger', 'دفتر الأجازات الدورية', 'الأجازات', 'تسجيل ومتابعة الأجازات الدورية.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('assistants-candidates-ledger', 'دفـــــتر قيد الأفراد المرشحين لكادر الأمناء', 'الترقيات', 'تسجيل ومتابعة الأفراد المرشحين لكادر الأمناء.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('assistants-officers-promotions-ledger', 'دفتر ترقيات المساعدين و المعاونين', 'الترقيات', 'تسجيل ومتابعة ترقيات المساعدين والمعاونين.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('bonuses-register-ledger', 'دفــــتر قيد العلاوات', 'العلاوات', 'تسجيل ومتابعة قيد العلاوات الممنوحة للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('complaints-ledger', 'دفتر قيــــد الشكـــــاوي', 'الشكاوي', 'تسجيل ومتابعة الشكاوي.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('conscripts-police-applications-ledger', 'دفتــــر المجندين الراغبين للعمل بهيئة الشرطة (جندي اول سائق)', 'الطلبات', 'تسجيل ومتابعة طلبات المجندين الراغبين للعمل بهيئة الشرطة.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('cultural-parade-attendance-ledger', 'دفتر حضور الطابور الثقافي', 'الطوابير الثقافية', 'تسجيل حضور الطابور الثقافي مع البيانات والتوقيعات.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('cultural-topic-ledger', 'دفتر موضوع الثقافي', 'الشئون الثقافية', 'تسجيل ومتابعة مواضيع الطوابير الثقافية والأنشطة الثقافية.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('cultural-training-follow-up-ledger', 'دفتـــــر متابعة التدريب الثقافي ( أفراد / مجندون / عاملون )', 'التدريب الثقافي', 'تسجيل ومتابعة التدريب الثقافي للأفراد والمجندون والعاملون.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('daily-conditions-ledger', 'دفتر يومية الأحوال', 'اليوميات', 'تسجيل يومية الأحوال اليومية مع البيانات والتوقيعات.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('disciplinary-cases-register-ledger', 'مسلسل قيد الدعاوي التأديبية الابتدائية', 'الدعاوي التأديبية', 'تسجيل ومتابعة الدعاوي التأديبية الابتدائية مع بيانات الإحالة والقيد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('disease-reporting-ledger', 'دفتر قيد الإبلاغ بالمرضى للأفراد', 'المرضى', 'تسجيل ومتابعة الإبلاغ عن مرضى الأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('drivers-booklets-delivery-ledger', 'دفتر تسليم كراسات السائقين افراد', 'السائقين', 'تسجيل ومتابعة تسليم كراسات السائقين الأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('drivers-ledger', 'دفتــــر الأفــــــــــــراد الســــــائقين', 'السائقين', 'تسجيل ومتابعة بيانات الأفراد السائقين.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('educational-teams-assistants-ledger', 'حصر الفرق التعليمية (أمناء ومساعدين)', 'التدريب والتأهيل', 'تسجيل ومتابعة الفرق التعليمية للأمناء والمساعدين.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('educational-teams-officers-ledger', 'حصر الفرق التعليمية (صف)', 'التدريب والتأهيل', 'تسجيل ومتابعة الفرق التعليمية للصف.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('educational-teams-soldiers-ledger', 'حصر الفرق التعليمية (جنود)', 'التدريب والتأهيل', 'تسجيل ومتابعة الفرق التعليمية للجنود.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('emergency-leave-ledger', 'دفتر الأجازات الطارئة', 'الأجازات', 'تسجيل ومتابعة الأجازات الطارئة.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('evaluation-confirmation-ledger', 'دفتر التقييم و التثبيت', 'التقييم والتثبيت', 'تسجيل ومتابعة التقييم والتثبيت للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('evaluations-ledger', 'دفتر التقييمات', 'التقييمات', 'تسجيل تقييمات الأفراد الذين تجاوزت خدمتهم 20 سنة مع القرارات وتواريخ صدورها.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('external-delegation-ledger', 'دفتر الندب الخارجي', 'الندب', 'تسجيل ومتابعة الندب الخارجي للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('external-departments-transfers-ledger', 'دفتر التنقلات داخل و خارج الادارة', 'النقلات', 'تسجيل ومتابعة تنقلات الأفراد خارج الإدارة.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('foreign-ministry-secondment-ledger', 'دفــــتر الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام', 'الإعارات', 'تسجيل ومتابعة الإعارات لوزارة الخارجية ومأموريات قوات حفظ السلام.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('hajj-umrah-ledger', 'دفتر الحج والعمرة', 'الإجازات الدينية', 'تسجيل ومتابعة الحج والعمرة للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('high-qualifications-ledger', 'دفتر الافراد الحاصلين علي مؤهلات عليا', 'المؤهلات', 'تسجيل ومتابعة الأفراد الحاصلين على مؤهلات عليا دراسية.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('incentive-bonuses-ledger', 'دفتــــــــــر العـــلاوات التشجيعيــــة', 'العلاوات', 'تسجيل ومتابعة العلاوات التشجيعية الممنوحة للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('installments-ledger', 'دفتر الاقساط الشهرية', 'الأقساط', 'تسجيل ومتابعة الأقساط الشهرية للأفراد مع تفصيل المدفوعات الشهرية.', '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	('internal-delegation-ledger', 'دفتر الندب الداخلي', 'الندب', 'تسجيل ومتابعة الندب الداخلي للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('internal-transfers-ledger', 'دفتر التنقلات الداخلية', 'النقلات', 'تسجيل ومتابعة التنقلات الداخلية للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('judicial-follow-up-ledger', 'دفتــر المتابعة القضائية في الدعاوي الجنائية والمدنية', 'القضايا القضائية', 'تسجيل ومتابعة القضايا والأمور القضائية.', '2025-12-27 14:20:50', '2025-12-27 14:20:53'),
	('leave-balance-ledger', 'اعتماد وفر رصيد الاجازات', 'الأجازات', 'تسجيل ومتابعة رصيد الأجازات للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:53'),
	('medical-decisions-ledger', 'دفتـــر قيد الافراد العاملين بالقرارات الطبية (عمل خفيف - المرضى النفسيين - قرار 259- مادة 51)', 'القرارات الطبية', 'تسجيل ومتابعة الأفراد العاملين بالقرارات الطبية لعمل خفيف والمرضى النفسيين طبقاً لقرار 259 مادة 51.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('memorandum-census-ledger', 'دفتـــر حصر المذكـــــرات', 'المذكرات', 'تسجيل ومتابعة حصر المذكرات.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('minor-penalties-ledger', 'دفتـــر الجــــزاءات صغــــري', 'الجزاءات', 'تسجيل ومتابعة الجزاءات الصغرى للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('monthly-installments-ledger', 'دفتـــــــر الاقـــــســـــــاط الشهــــــــرية', 'الأقساط', 'تسجيل ومتابعة الأقساط الشهرية للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('officers-candidates-ledger', 'دفـــــتر قيد الامناء المرشحين لكادر الضباط (ليســــانس - شـــرف)', 'الترقيات', 'تسجيل ومتابعة الأمناء المرشحين لكادر الضباط.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('officers-delegated-work-ledger', 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط', 'العمل المسند', 'تسجيل ومتابعة الأمناء المسند إليهم أعمال الضباط.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('officers-promotions-ledger', 'دفتر ترقيات الامناء', 'الترقيات', 'تسجيل ومتابعة ترقيات الأمناء.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('outgoing-mail-ledger', 'دفتــــر الصــــــــــادر', 'المكاتبات', 'تسجيل ومتابعة الخطابات الصادرة.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('penalties-clearance-ledger', 'دفتر محـــو الجزاءات الإدارية', 'الجزاءات الإدارية', 'تسجيل ومتابعة محو الجزاءات الإدارية للأفراد.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('pensions-register-ledger', 'دفتر قيد أفراد المعاشات و المنهي خدمتهم', 'المعاشات', 'تسجيل قيد أفراد المعاشات والمنهي خدمتهم.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('periodic-training-completion-ledger', 'دفتر سجل حصر الأفراد الذين أتموا التدريب الدوري العام والتكراري', 'التدريب والتأهيل', 'تسجيل ومتابعة الأفراد الذين أتموا التدريب الدوري العام والتكراري.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('police-sergeants-replacement-ledger', 'دفتر حصر أمناء الشرطة الصادر لهم قرار بالإحلال محل الساده الضباط', 'الإحلال محل الضباط', 'تسجيل ومتابعة أمناء الشرطة الصادر لهم قرار بالإحلال محل السادة الضباط مع بيانات التقييمات المختلفة.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('postponed-promotions-ledger', 'دفــــتر قيد الافراد المؤجلة ترقيتهم', 'الترقيات', 'تسجيل ومتابعة الأفراد المؤجلة ترقيتهم.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('probation-period-ledger', 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم', 'فترة الاختبار', 'تسجيل ومتابعة الموضوعين تحت الاختبار والمرجأ تثبيتهم.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('professionals-additional-salaries-ledger', 'دفتر الرواتب الإضافية للمهنيين', 'الرواتب', 'تسجيل ومتابعة الرواتب الإضافية للمهنيين.', '2025-12-27 14:20:50', '2025-12-27 14:20:53'),
	('promotion-training-groups-ledger', 'دفتر فرق التأهيل للترقي', 'التدريب والتأهيل', 'تسجيل ومتابعة فرق التأهيل للترقي.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('promotions-assistants-ledger', 'دفتر الترقيات (عادية / استثنائية) (معاونين)', 'الترقيات', 'تسجيل ومتابعة ترقيات المعاونين.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('promotions-deputies-ledger', 'دفتر الترقيات (عادية / استثنائية) (مساعدين)', 'الترقيات', 'تسجيل ومتابعة ترقيات المساعدين.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('promotions-ledger', 'دفتــــر قيد الترقيات (عادية - استثنائية)', 'الترقيات', 'تسجيل ومتابعة الترقيات العادية والاستثنائية للأفراد.', '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	('promotions-soldiers-ledger', 'دفتر الترقيات (عادية / استثنائية) (الصف والجنود)', 'الترقيات', 'تسجيل ومتابعة ترقيات الصف والجنود.', '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	('reserve-transfer-ledger', 'دفتر النقل للاحتياط', 'النقلات', 'تسجيل ومتابعة قرارات النقل للاحتياط مع بيانات الأفراد والإجراءات.', '2025-12-27 14:20:51', '2025-12-27 14:20:52'),
	('secret-reports-appeal-ledger', 'دفتر التظلم من التقارير السرية', 'التظلمات', 'تسجيل ومتابعة التظلمات من التقارير السرية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('secret-reports-ledger', 'دفتـــــــر التقاريــــــــــر السريــــــــــــية', 'التقارير', 'تسجيل ومتابعة التقارير السرية.', '2025-12-27 14:20:51', '2025-12-27 14:20:52'),
	('service-termination-absence-ledger', 'دفتــــرإنهاء الخدمة (للانقطاع عن العمل-الأستقالة)', 'إنهاء الخدمة', 'تسجيل ومتابعة إنهاء الخدمة للانقطاع عن العمل.', '2025-12-27 14:20:51', '2025-12-27 14:20:53'),
	('service-termination-death-ledger', 'دفتــــر إنهاء الخدمة (للوفاء - للوفاء اصابه - الاستشهاد)', 'إنهاء الخدمة', 'تسجيل ومتابعة إنهاء الخدمة للوفاء والوفاء اصابة والاستشهاد.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('service-termination-evaluation-ledger', 'دفتــر إنهاء الخدمة (للتقييم)', 'إنهاء الخدمة', 'تسجيل ومتابعة إنهاء الخدمة للتقييم مع بيانات المعاش والإجازات والخدمة الفعلية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('service-termination-ledger', 'دفــــتر إنهاء الخدمة (النقل لوظيفه مدنيه - عدم اللياقه الطبيه)', 'إنهاء الخدمة', 'تسجيل ومتابعة إنهاء خدمة الأفراد.', '2025-12-27 14:20:51', '2025-12-27 14:20:53'),
	('service-termination-retirement-ledger', 'دفتــــر إنهاء الخدمة (لبلوغ السن القانوني - أسباب أخري)', 'إنهاء الخدمة', 'تسجيل ومتابعة إنهاء الخدمة لبلوغ السن القانوني وأسباب أخرى.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('sick-leave-ledger', 'دفتر الأجازات المرضية', 'الأجازات', 'تسجيل ومتابعة الأجازات المرضية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('special-leave-ledger', 'دفتر الأجازات الخاصة', 'الأجازات', 'تسجيل ومتابعة الأجازات الخاصة للأفراد مع بيانات الموافقة والقرارات.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('suspended-personnel-ledger', 'دفــــتر قيد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون)', 'الإيقاف عن العمل', 'تسجيل ومتابعة الأفراد الموقوفين عن العمل (احترازي - عقابي - بقوة القانون).', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('university-enrollment-ledger', 'دفتــــر الأفراد المنتسبين للجامعات والمعاهد العليا', 'التعليم العالي', 'تسجيل ومتابعة الأفراد المنتسبين للجامعات والمعاهد العليا.', '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	('weapons-ban-criminal-ledger', 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)', 'المنوعات', 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب جنائية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('weapons-ban-medical-ledger', 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)', 'المنوعات', 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب طبية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	('weapons-ban-political-ledger', 'دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)', 'المنوعات', 'تسجيل ومتابعة الأفراد الممنوعين من حمل السلاح لأسباب سياسية.', '2025-12-27 14:20:51', '2025-12-27 14:20:51');
/*!40000 ALTER TABLE `ledger_definitions` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.ledger_entries
CREATE TABLE IF NOT EXISTS `ledger_entries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ledger_id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `person_id` bigint unsigned DEFAULT NULL,
  `serial_number` int unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ledger_entries_ledger_id_person_id_index` (`ledger_id`,`person_id`),
  KEY `ledger_entries_ledger_id_serial_number_index` (`ledger_id`,`serial_number`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.ledger_entries: 3 rows
DELETE FROM `ledger_entries`;
/*!40000 ALTER TABLE `ledger_entries` DISABLE KEYS */;
INSERT INTO `ledger_entries` (`id`, `ledger_id`, `person_id`, `serial_number`, `created_at`, `updated_at`) VALUES
	(1, 'bonuses-register-ledger', 2, 1, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(2, 'absent-personnel-ledger', 2, 1, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(3, 'additional-salaries-ledger', 2, 1, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(4, 'external-departments-transfers-ledger', 1, 1, '2025-12-28 06:29:04', '2025-12-28 06:29:04');
/*!40000 ALTER TABLE `ledger_entries` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.ledger_entry_values
CREATE TABLE IF NOT EXISTS `ledger_entry_values` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `entry_id` bigint unsigned NOT NULL,
  `field_id` bigint unsigned NOT NULL,
  `value_string` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `value_number` decimal(15,4) DEFAULT NULL,
  `value_date` date DEFAULT NULL,
  `value_boolean` tinyint(1) DEFAULT NULL,
  `value_json` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ledger_entry_values_entry_id_foreign` (`entry_id`),
  KEY `ledger_entry_values_field_id_value_string_index` (`field_id`,`value_string`),
  KEY `ledger_entry_values_field_id_value_number_index` (`field_id`,`value_number`),
  KEY `ledger_entry_values_field_id_value_date_index` (`field_id`,`value_date`)
) ENGINE=MyISAM AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.ledger_entry_values: 26 rows
DELETE FROM `ledger_entry_values`;
/*!40000 ALTER TABLE `ledger_entry_values` DISABLE KEYS */;
INSERT INTO `ledger_entry_values` (`id`, `entry_id`, `field_id`, `value_string`, `value_number`, `value_date`, `value_boolean`, `value_json`, `created_at`, `updated_at`) VALUES
	(1, 1, 801, 'امين شرطة ثالث', NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(2, 1, 802, '', NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(3, 1, 803, 'علي عمر سيد', NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(4, 1, 804, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(5, 1, 805, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(6, 1, 806, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(7, 1, 807, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(8, 1, 808, 'الإدارة العامة لتدريب قوات الامن', NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(9, 1, 809, '', NULL, NULL, NULL, NULL, '2025-12-27 18:21:25', '2025-12-27 18:21:25'),
	(10, 2, 825, 'امين شرطة ثالث', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(11, 2, 826, '', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(12, 2, 827, 'علي عمر سيد', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(13, 2, 828, 'الإدارة العامة لتدريب قوات الامن', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(14, 2, 829, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(15, 2, 830, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(16, 2, 831, 'وةمظطك', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(17, 2, 832, '', NULL, NULL, NULL, NULL, '2025-12-27 18:29:20', '2025-12-27 18:29:20'),
	(18, 3, 1201, 'امين شرطة ثالث', NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(19, 3, 1202, '', NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(20, 3, 1203, 'علي عمر سيد', NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(21, 3, 1204, 'نننكم', NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(22, 3, 1205, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(23, 3, 1206, NULL, NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(24, 3, 1207, NULL, -4.0000, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(25, 3, 1208, '', NULL, NULL, NULL, NULL, '2025-12-27 18:38:23', '2025-12-27 18:38:23'),
	(26, 4, 1017, '', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(27, 4, 1018, 'محمود مدحت فاروق', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(28, 4, 1019, '', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(29, 4, 1020, '', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(30, 4, 1021, '2025', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(31, 4, 1022, 'لايوجد', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(32, 4, 1023, 'مديرية امن الجيزة', NULL, NULL, NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04'),
	(33, 4, 1024, NULL, NULL, '2025-12-28', NULL, NULL, '2025-12-28 06:29:04', '2025-12-28 06:29:04');
/*!40000 ALTER TABLE `ledger_entry_values` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.ledger_fields
CREATE TABLE IF NOT EXISTS `ledger_fields` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ledger_id` varchar(191) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `key` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `label` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `required` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ledger_fields_ledger_id_key_unique` (`ledger_id`,`key`)
) ENGINE=MyISAM AUTO_INCREMENT=1339 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.ledger_fields: 742 rows
DELETE FROM `ledger_fields`;
/*!40000 ALTER TABLE `ledger_fields` DISABLE KEYS */;
INSERT INTO `ledger_fields` (`id`, `ledger_id`, `key`, `label`, `type`, `sort_order`, `required`, `created_at`, `updated_at`) VALUES
	(76, 'cultural-parade-attendance-ledger', 'serialNumber', 'مسلسل', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(77, 'cultural-parade-attendance-ledger', 'minute', 'دقيقة', 'number', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(78, 'cultural-parade-attendance-ledger', 'hour', 'ساعة', 'number', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(79, 'cultural-parade-attendance-ledger', 'date', 'تاريخ اليوم', 'date', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(80, 'cultural-parade-attendance-ledger', 'data', 'البيـــــــــــــــــــــــــــان', 'text', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(81, 'cultural-parade-attendance-ledger', 'topic', 'موضـــــــوع', 'text', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(82, 'cultural-parade-attendance-ledger', 'signature', 'التوقيع باسم مقروء', 'text', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(83, 'cultural-topic-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(84, 'cultural-topic-ledger', 'paradeType', 'نوع الطابور', 'text', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(85, 'cultural-topic-ledger', 'date', 'تاريخه', 'date', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(86, 'cultural-topic-ledger', 'departureTime', 'بند وساعة قيام القوة للطابور', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(87, 'cultural-topic-ledger', 'returnTime', 'بند وساعة عودة القوة من الطابور', 'text', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(88, 'cultural-topic-ledger', 'duration', 'مدة الطابور', 'text', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(89, 'cultural-topic-ledger', 'topic', 'موضوع الطابور', 'text', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(90, 'cultural-topic-ledger', 'paradeCommander', 'اسم قائد الطابور', 'text', 7, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(91, 'cultural-topic-ledger', 'attendingOfficers', 'أسماء السادة الضباط الذين حضروا الطابور', 'textarea', 8, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(92, 'cultural-topic-ledger', 'notes', 'الملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(93, 'cultural-training-follow-up-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(94, 'cultural-training-follow-up-ledger', 'lectureDate', 'تاريخ انعقاد الدرس', 'date', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(95, 'cultural-training-follow-up-ledger', 'topic', 'موضــــــوع الــــــدرس', 'text', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(96, 'cultural-training-follow-up-ledger', 'lecturerName', 'اســـــم المحاضــــــر', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(97, 'cultural-training-follow-up-ledger', 'attendeesCount', 'عدة المنتظمين', 'number', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(98, 'cultural-training-follow-up-ledger', 'notes', 'ملاحظـــــات', 'textarea', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(99, 'daily-conditions-ledger', 'serialNumber', 'مسلسل', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(100, 'daily-conditions-ledger', 'minute', 'دقيقة', 'number', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(101, 'daily-conditions-ledger', 'hour', 'ساعة', 'number', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(102, 'daily-conditions-ledger', 'date', 'تاريخ اليوم', 'date', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(103, 'daily-conditions-ledger', 'data', 'البيـــــــــــــــــــــــــــان', 'text', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(104, 'daily-conditions-ledger', 'topic', 'موضـــــــوع', 'text', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(105, 'daily-conditions-ledger', 'signature', 'التوقيع باسم مقروء', 'text', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(106, 'disciplinary-cases-register-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(107, 'disciplinary-cases-register-ledger', 'fullName', 'الاســــــم', 'text', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(108, 'disciplinary-cases-register-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(109, 'disciplinary-cases-register-ledger', 'referralDecision', 'رقم قرار الإحالة وتاريخ قرار الإحالة', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(110, 'disciplinary-cases-register-ledger', 'entity', 'الجهـــــة', 'text', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(111, 'disciplinary-cases-register-ledger', 'caseNumber', 'رقم الدعوي التأدبية الابتدائية', 'text', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(112, 'disciplinary-cases-register-ledger', 'registrationDate', 'تاريخ قيد الدعوي التأدبية الابتدائية', 'date', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(113, 'disease-reporting-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(114, 'disease-reporting-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(115, 'disease-reporting-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(116, 'disease-reporting-ledger', 'fullName', 'الأســـــــم رباعيـــــاً', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(117, 'disease-reporting-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(118, 'disease-reporting-ledger', 'lightWork', 'العمل الخفيف المصرح به', 'text', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(119, 'disease-reporting-ledger', 'followUpResult', 'نتيجة المتابعة', 'text', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(120, 'disease-reporting-ledger', 'diseaseReportingDate', 'تاريخ الإبلاغ بالمرضى', 'date', 7, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(121, 'disease-reporting-ledger', 'medicalCommissionDiagnosis', 'العرض على القومسيون الطبي (التشخيص)', 'text', 8, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(122, 'disease-reporting-ledger', 'medicalExaminationDate', 'تاريخ نتيجة الكشف الطبي', 'date', 9, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(123, 'disease-reporting-ledger', 'returnToWorkDate', 'تاريخ العودة للعمل', 'date', 10, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(404, 'officers-promotions-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(405, 'officers-promotions-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(406, 'officers-promotions-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(407, 'officers-promotions-ledger', 'fullName', 'اســــــــــم رباعيـــــاً', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(408, 'officers-promotions-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(409, 'officers-promotions-ledger', 'appointmentDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(410, 'officers-promotions-ledger', 'promotionSecondLieutenant', 'تاريخ ترقية أ.ش.ثان', 'date', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(411, 'officers-promotions-ledger', 'promotionFirstLieutenant', 'تاريخ ترقية أ.ش.أول', 'date', 7, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(412, 'officers-promotions-ledger', 'promotionExcellent', 'تاريخ ترقية أ.ش.ممتاز', 'date', 8, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(413, 'officers-promotions-ledger', 'promotionExcellentSecond', 'تاريخ ترقية أ.ش.ممتاز ثان', 'date', 9, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(414, 'officers-promotions-ledger', 'promotionExcellentFirst', 'تاريخ ترقية أ.ش.ممتاز أول', 'date', 10, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(415, 'officers-promotions-ledger', 'notes', 'ملاحظات', 'textarea', 11, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(467, 'police-sergeants-replacement-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(468, 'police-sergeants-replacement-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(469, 'police-sergeants-replacement-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(470, 'police-sergeants-replacement-ledger', 'fullName', 'الاســــــــــم', 'text', 3, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(471, 'police-sergeants-replacement-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(472, 'police-sergeants-replacement-ledger', 'approvalDate', 'تاريخ الموافقة', 'date', 5, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(473, 'police-sergeants-replacement-ledger', 'assignedWork', 'العمل المسند', 'text', 6, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(474, 'police-sergeants-replacement-ledger', 'decisionDate', 'تاريخ صدور القرار', 'date', 7, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(475, 'police-sergeants-replacement-ledger', 'affiliatedEntity', 'الجهة التابع لها', 'text', 8, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(476, 'police-sergeants-replacement-ledger', 'firstEvaluationDate', 'تاريخ التقييم الأول', 'date', 9, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(477, 'police-sergeants-replacement-ledger', 'secondEvaluationDate', 'تاريخ التقييم الثاني', 'date', 10, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(478, 'police-sergeants-replacement-ledger', 'thirdEvaluationDate', 'تاريـخ التقييم الثالث', 'date', 11, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(479, 'police-sergeants-replacement-ledger', 'fourthEvaluationDate', 'تاريخ التقييم الرابع', 'date', 12, 0, '2025-12-27 14:20:50', '2025-12-27 14:20:50'),
	(603, 'service-termination-evaluation-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(604, 'service-termination-evaluation-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(605, 'service-termination-evaluation-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(606, 'service-termination-evaluation-ledger', 'fullName', 'الاســــــــم رباعياً', 'text', 3, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(607, 'service-termination-evaluation-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(608, 'service-termination-evaluation-ledger', 'appointmentDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(609, 'service-termination-evaluation-ledger', 'workplace', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(610, 'service-termination-evaluation-ledger', 'terminationDecisionNumber', 'رقم قرار إنهاء الخدمة للتقييم', 'text', 7, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(611, 'service-termination-evaluation-ledger', 'terminationDecisionDate', 'تاريخ قرار إنهاء الخدمة للتقييم', 'date', 8, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(612, 'service-termination-evaluation-ledger', 'pensionFileNumber', 'رقم إرسال ملف المعاش', 'text', 9, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(613, 'service-termination-evaluation-ledger', 'pensionFileDate', 'تاريخ إرسال ملف المعاش', 'date', 10, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(614, 'service-termination-evaluation-ledger', 'availableLeaveFileNumber', 'رقم إرسال متوفر الإجازات', 'text', 11, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(615, 'service-termination-evaluation-ledger', 'availableLeaveFileDate', 'تاريخ إرسال متوفر الإجازات', 'date', 12, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(616, 'service-termination-evaluation-ledger', 'actualServiceYears', 'عدد سنوات الخدمة الفعلية', 'number', 13, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(617, 'service-termination-evaluation-ledger', 'notes', 'ملاحظات', 'text', 14, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(644, 'special-leave-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(645, 'special-leave-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(646, 'special-leave-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(647, 'special-leave-ledger', 'fullName', 'الاســــــــــــم رباعــــــيا', 'text', 3, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(648, 'special-leave-ledger', 'appointmentDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(649, 'special-leave-ledger', 'workplace', 'الجهة', 'text', 5, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(650, 'special-leave-ledger', 'approvalDate', 'تاريخ الموافقة', 'date', 6, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(651, 'special-leave-ledger', 'leaveReason', 'سبب الاجازة', 'text', 7, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(652, 'special-leave-ledger', 'durationFrom', 'المدة من', 'date', 8, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(653, 'special-leave-ledger', 'durationTo', 'المدة إلى', 'date', 9, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(654, 'special-leave-ledger', 'decisionNumber', 'رقم وتاريخ القرار', 'text', 10, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(655, 'special-leave-ledger', 'notes', 'ملاحظات', 'text', 11, 0, '2025-12-27 14:20:51', '2025-12-27 14:20:51'),
	(697, 'weapons-ban-criminal-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(698, 'weapons-ban-criminal-ledger', 'fullName', 'أســــم رباعيــًا', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(699, 'weapons-ban-criminal-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(700, 'weapons-ban-criminal-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(701, 'weapons-ban-criminal-ledger', 'unit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(702, 'weapons-ban-criminal-ledger', 'banReason', 'سبب المنع', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(703, 'weapons-ban-criminal-ledger', 'banDate', 'تاريخ المنع', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(704, 'weapons-ban-criminal-ledger', 'liftDate', 'تاريخ رفعه من المنع', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(705, 'weapons-ban-criminal-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(706, 'weapons-ban-political-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(707, 'weapons-ban-political-ledger', 'fullName', 'أســــم رباعيــًا', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(708, 'weapons-ban-political-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(709, 'weapons-ban-political-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(710, 'weapons-ban-political-ledger', 'unit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(711, 'weapons-ban-political-ledger', 'banReason', 'سبب المنع', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(712, 'weapons-ban-political-ledger', 'banDate', 'تاريخ المنع', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(713, 'weapons-ban-political-ledger', 'liftDate', 'تاريخ رفعه من المنع', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(714, 'weapons-ban-political-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(715, 'weapons-ban-medical-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(716, 'weapons-ban-medical-ledger', 'fullName', 'أســــم رباعيــًا', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(717, 'weapons-ban-medical-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(718, 'weapons-ban-medical-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(719, 'weapons-ban-medical-ledger', 'unit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(720, 'weapons-ban-medical-ledger', 'banReason', 'سبب المنع', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(721, 'weapons-ban-medical-ledger', 'banDate', 'تاريخ المنع', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(722, 'weapons-ban-medical-ledger', 'liftDate', 'تاريخ رفعه من المنع', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(723, 'weapons-ban-medical-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(724, 'reserve-transfer-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(725, 'reserve-transfer-ledger', 'fullName', 'الاسم', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(726, 'reserve-transfer-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(727, 'reserve-transfer-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(728, 'reserve-transfer-ledger', 'unit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(729, 'reserve-transfer-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(730, 'reserve-transfer-ledger', 'hireDate', 'تاريخ التعيين', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(731, 'reserve-transfer-ledger', 'transferDecisionNumber', 'رقم قرار النقل', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(732, 'reserve-transfer-ledger', 'transferDecisionDate', 'تاريخ قرار النقل', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(733, 'reserve-transfer-ledger', 'transferDate', 'تاريخ النقل الفعلي', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(734, 'reserve-transfer-ledger', 'notes', 'ملاحظات', 'textarea', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(735, 'alimony-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(736, 'alimony-ledger', 'fullName', 'الاسم', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(737, 'alimony-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(738, 'alimony-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(739, 'alimony-ledger', 'courtName', 'اسم المحكمة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(740, 'alimony-ledger', 'caseNumber', 'رقم القضية', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(741, 'alimony-ledger', 'judgmentDate', 'تاريخ الحكم', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(742, 'alimony-ledger', 'monthlyAmount', 'المبلغ الشهري', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(743, 'alimony-ledger', 'beneficiaries', 'أسماء المستحقين', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(744, 'alimony-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(745, 'installments-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(746, 'installments-ledger', 'fullName', 'الاســـــــم رباعيـــاً', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(747, 'installments-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(748, 'installments-ledger', 'amountPounds', 'المبلغ (جنيه)', 'number', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(749, 'installments-ledger', 'amountPiasters', 'المبلغ (قرش)', 'number', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(750, 'installments-ledger', 'loanType', 'نوع القرض', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(751, 'installments-ledger', 'installmentsCount', 'عدد الأقساط', 'number', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(752, 'installments-ledger', 'startDate', 'تاريخ بداية القسط', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(753, 'installments-ledger', 'endDate', 'تاريخ نهاية القسط', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(754, 'installments-ledger', 'notes', 'ملاحظــــات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(755, 'installments-ledger', 'january', 'ينــايـــر', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(756, 'installments-ledger', 'february', 'فــــبرايــر', 'text', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(757, 'installments-ledger', 'march', 'مــارس', 'text', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(758, 'installments-ledger', 'april', 'إبـــــريل', 'text', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(759, 'installments-ledger', 'may', 'مــــايــــو', 'text', 14, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(760, 'installments-ledger', 'june', 'يــونـيــه', 'text', 15, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(761, 'installments-ledger', 'july', 'يــولـــيــه', 'text', 16, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(762, 'installments-ledger', 'august', 'أغسطس', 'text', 17, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(763, 'installments-ledger', 'september', 'سبتمبــر', 'text', 18, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(764, 'installments-ledger', 'october', 'اكــتــوبــر', 'text', 19, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(765, 'installments-ledger', 'november', 'نــوفـمــبر', 'text', 20, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(766, 'installments-ledger', 'december', 'ديسمــــبر', 'text', 21, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(767, 'medical-decisions-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(768, 'medical-decisions-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(769, 'medical-decisions-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(770, 'medical-decisions-ledger', 'fullName', 'الاســم رباعيــــاً', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(771, 'medical-decisions-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(772, 'medical-decisions-ledger', 'workUnit', 'جهة العمل', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(773, 'medical-decisions-ledger', 'commissionPresentationDate', 'تـــاريــخ العرض على القومسيون', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(774, 'medical-decisions-ledger', 'commissionResult', 'نتيجــــة العرض على القومسيون', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(775, 'medical-decisions-ledger', 'medicalCommitteeDecision66', 'قرار اللجنة الطبية مادة 66سابقا ماده 51 حالياً', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(776, 'medical-decisions-ledger', 'decision259', 'قرار 259', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(777, 'medical-decisions-ledger', 'lightWorkDecision', 'قرار عمل خفيف', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(778, 'medical-decisions-ledger', 'mentalPatientsDecision', 'مرضى نفسيين', 'text', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(779, 'medical-decisions-ledger', 'announcementDate', 'تاريخ اعلان الفرد بنتيجة القومسيون', 'date', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(780, 'high-qualifications-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(781, 'high-qualifications-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(782, 'high-qualifications-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(783, 'high-qualifications-ledger', 'fullName', 'الأســــم بالكامل رباعيــًا', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(784, 'high-qualifications-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(785, 'high-qualifications-ledger', 'qualification', 'المؤهل الدراسي الحاصل عليه', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(786, 'high-qualifications-ledger', 'qualificationDate', 'تاريخ الحصول عليه', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(787, 'high-qualifications-ledger', 'issuingAuthority', 'جهة الحصول', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(788, 'high-qualifications-ledger', 'sector', 'القطاع', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(789, 'high-qualifications-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(790, 'incentive-bonuses-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(791, 'incentive-bonuses-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(792, 'incentive-bonuses-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(793, 'incentive-bonuses-ledger', 'fullName', 'الأســـــــــــــم  رباعيــــــًا', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(794, 'incentive-bonuses-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(795, 'incentive-bonuses-ledger', 'lastPromotionDate', 'تاريخ اخر ترقية', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(796, 'incentive-bonuses-ledger', 'bonusGrantDate', 'تاريخ منحة العلاوة لتشجيعية', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(797, 'incentive-bonuses-ledger', 'bonusAmount', 'قيمة العلاوة', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(798, 'incentive-bonuses-ledger', 'workUnit', 'جهة العمل', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(799, 'incentive-bonuses-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(800, 'bonuses-register-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(801, 'bonuses-register-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(802, 'bonuses-register-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(803, 'bonuses-register-ledger', 'fullName', 'الأســـــــــــــم  رباعيــــــًا', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(804, 'bonuses-register-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(805, 'bonuses-register-ledger', 'lastPromotionDate', 'تاريخ اخر ترقية', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(806, 'bonuses-register-ledger', 'bonusGrantDate', 'تاريخ منحة العلاوة لتشجيعية', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(807, 'bonuses-register-ledger', 'bonusAmount', 'قيمة العلاوة', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(808, 'bonuses-register-ledger', 'workUnit', 'جهة العمل', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(809, 'bonuses-register-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(810, 'suspended-personnel-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(811, 'suspended-personnel-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(812, 'suspended-personnel-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(813, 'suspended-personnel-ledger', 'fullName', 'اســــــم رباعياً', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(814, 'suspended-personnel-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(815, 'suspended-personnel-ledger', 'workUnit', 'جهة العمل', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(816, 'suspended-personnel-ledger', 'suspensionReason', 'سبب الإيقاف عن العمل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(817, 'suspended-personnel-ledger', 'suspensionDecision', 'قرار الإيقاف عن العمل', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(818, 'suspended-personnel-ledger', 'suspensionExtensionFrom', 'تجديد مدة الإيقاف عن العمل من', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(819, 'suspended-personnel-ledger', 'suspensionExtensionTo', 'تجديد مدة الإيقاف عن العمل الي', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(820, 'suspended-personnel-ledger', 'extensionDecisionNumber', 'رقم قرار التجديد', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(821, 'suspended-personnel-ledger', 'extensionDecisionDate', 'تاريخ قرار التجديد', 'date', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(822, 'suspended-personnel-ledger', 'liftSuspensionDecision', 'قرار رفع الإيقاف', 'text', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(823, 'suspended-personnel-ledger', 'returnToWorkDate', 'تاريخ العودة الي العمل', 'date', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(824, 'absent-personnel-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(825, 'absent-personnel-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(826, 'absent-personnel-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(827, 'absent-personnel-ledger', 'fullName', 'اســــــــــم رباعيـــــا', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(828, 'absent-personnel-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(829, 'absent-personnel-ledger', 'absenceDate', 'تاريخ الانقطاع', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(830, 'absent-personnel-ledger', 'returnDate', 'تاريخ العودة', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(831, 'absent-personnel-ledger', 'actionsTaken', 'ما تم إجراءات', 'textarea', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(832, 'absent-personnel-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(833, 'penalties-clearance-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(834, 'penalties-clearance-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(835, 'penalties-clearance-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(836, 'penalties-clearance-ledger', 'fullName', 'اســــــم رباعيا', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(837, 'penalties-clearance-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(838, 'penalties-clearance-ledger', 'workUnit', 'جهة العمل', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(839, 'penalties-clearance-ledger', 'penaltiesCount', 'عدد الجزاءات', 'number', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(840, 'penalties-clearance-ledger', 'lastPenaltyDate', 'تاريخ اخر جزاء', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(841, 'penalties-clearance-ledger', 'sentPapersNumber', 'رقم الأوراق المرسلة', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(842, 'penalties-clearance-ledger', 'sentPapersDate', 'تاريخ الأوراق المرسلة', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(843, 'penalties-clearance-ledger', 'clearanceDecisionNumber', 'رقم قرار محو الجزاءات', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(844, 'penalties-clearance-ledger', 'clearanceDecisionDate', 'تاريخ قرار محو الجزاءات', 'date', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(845, 'penalties-clearance-ledger', 'issuingAuthority', 'الجهة التي أصدرت قرار المحو', 'text', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(846, 'penalties-clearance-ledger', 'notes', 'ملاحظات', 'textarea', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(847, 'minor-penalties-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(848, 'minor-penalties-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(849, 'minor-penalties-ledger', 'fullName', 'اســــــم رباعيـــــaً', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(850, 'minor-penalties-ledger', 'workUnit', 'الجهة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(851, 'minor-penalties-ledger', 'violationType', 'نوع المخالفة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(852, 'minor-penalties-ledger', 'penalty', 'الجزاء', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(853, 'minor-penalties-ledger', 'penaltyDate', 'تاريخ الجزاء', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(854, 'minor-penalties-ledger', 'penaltySignature', 'توقيع الجزاء', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(855, 'minor-penalties-ledger', 'executionClause', 'بند التنفيذ', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(856, 'minor-penalties-ledger', 'executionDate', 'تاريخ التنفيذ', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(857, 'minor-penalties-ledger', 'inventoryNumber', 'رقم الحصر', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(858, 'minor-penalties-ledger', 'notes', 'ملاحظات', 'textarea', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(859, 'memorandum-census-ledger', 'workUnit', 'الجهة', 'searchable-select', 0, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(860, 'memorandum-census-ledger', 'violationDescription', 'وصف المخالفة', 'textarea', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(861, 'memorandum-census-ledger', 'absenceClause', 'بند الغياب', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(862, 'memorandum-census-ledger', 'attendanceClause', 'بند الحضور', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(863, 'memorandum-census-ledger', 'penalty', 'الجزاء', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(864, 'memorandum-census-ledger', 'orderFrom', 'بأمر من', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(865, 'memorandum-census-ledger', 'signatureBy', 'توقيع', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(866, 'memorandum-census-ledger', 'majorNumber', 'رقم كبرى', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(867, 'memorandum-census-ledger', 'minorNumber', 'رقم صغرى', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(868, 'memorandum-census-ledger', 'recipient', 'المستلم', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(869, 'monthly-installments-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(870, 'monthly-installments-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(871, 'monthly-installments-ledger', 'fullName', 'اســـــــم رباعيـــaً', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(872, 'monthly-installments-ledger', 'amount', 'المبلغ', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(873, 'monthly-installments-ledger', 'loanType', 'نوع القرض', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(874, 'monthly-installments-ledger', 'installmentsCount', 'عدد الأقساط', 'number', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(875, 'monthly-installments-ledger', 'startDate', 'تاريخ بداية القسط', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(876, 'monthly-installments-ledger', 'endDate', 'تاريخ نهاية القسط', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(877, 'monthly-installments-ledger', 'january', 'ينــايـــر', 'number', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(878, 'monthly-installments-ledger', 'february', 'فــــبرايــر', 'number', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(879, 'monthly-installments-ledger', 'march', 'مــارس', 'number', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(880, 'monthly-installments-ledger', 'april', 'إبـــــريل', 'number', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(881, 'monthly-installments-ledger', 'may', 'مــــايــــو', 'number', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(882, 'monthly-installments-ledger', 'june', 'يــونـيــه', 'number', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(883, 'monthly-installments-ledger', 'july', 'يــولـــيــه', 'number', 14, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(884, 'monthly-installments-ledger', 'august', 'أغسطس', 'number', 15, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(885, 'monthly-installments-ledger', 'september', 'سبتمبــر', 'number', 16, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(886, 'monthly-installments-ledger', 'october', 'اكــتــوبــر', 'number', 17, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(887, 'monthly-installments-ledger', 'november', 'نــوفـمــبر', 'number', 18, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(888, 'monthly-installments-ledger', 'december', 'ديسمــــبر', 'number', 19, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(889, 'promotions-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(890, 'promotions-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(891, 'promotions-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(892, 'promotions-ledger', 'fullName', 'اســــــم رباعيـــــaً', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(893, 'promotions-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(894, 'promotions-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(895, 'promotions-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(896, 'promotions-ledger', 'promotionExcellent', 'أ.ش.ممتاز', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(897, 'promotions-ledger', 'promotionVeryGood', 'أ.ش.جيد جداً', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(898, 'promotions-ledger', 'promotionGood', 'أ.ش.جيد', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(899, 'promotions-ledger', 'promotionPass', 'أ.ش.مقبول', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(900, 'promotions-ledger', 'promotionWeak', 'أ.ش.ضعيف', 'text', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(901, 'promotions-ledger', 'notes', 'ملاحظات', 'textarea', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(902, 'officers-delegated-work-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(903, 'officers-delegated-work-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(904, 'officers-delegated-work-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(905, 'officers-delegated-work-ledger', 'fullName', 'الأســـــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(906, 'officers-delegated-work-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(907, 'officers-delegated-work-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(908, 'officers-delegated-work-ledger', 'workBeforeDecision', 'العمل السند اليه قبل صدور القرار', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(909, 'officers-delegated-work-ledger', 'decisionNumber', 'رقم القرار', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(910, 'officers-delegated-work-ledger', 'decisionDate', 'تاريخ القرار', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(911, 'officers-delegated-work-ledger', 'workAfterDecision', 'العمل السند اليه بعد صدور القرار', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(912, 'officers-delegated-work-ledger', 'incentiveDate', 'تاريخ صدور الحافز', 'date', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(913, 'officers-delegated-work-ledger', 'promotionDate', 'تاريخ الرفع', 'date', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(914, 'officers-delegated-work-ledger', 'promotionReason', 'سبب الرفع', 'text', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(915, 'officers-delegated-work-ledger', 'fitnessReport', 'تقرير الصلاحية', 'textarea', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(916, 'external-delegation-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(917, 'external-delegation-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(918, 'external-delegation-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(919, 'external-delegation-ledger', 'fullName', 'اســــــــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(920, 'external-delegation-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(921, 'external-delegation-ledger', 'decisionNumber', 'رقم القرار', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(922, 'external-delegation-ledger', 'decisionDate', 'تاريخة', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(923, 'external-delegation-ledger', 'delegationFrom', 'من', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(924, 'external-delegation-ledger', 'delegationTo', 'الي', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(925, 'external-delegation-ledger', 'delegatedUnit', 'الجهة المنتدب اليها', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(926, 'external-delegation-ledger', 'delegationReason', 'سبب الانتداب', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(927, 'external-delegation-ledger', 'departureDate', 'تاريخ القيام', 'date', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(928, 'external-delegation-ledger', 'returnDate', 'تاريخ العودة', 'date', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(929, 'external-delegation-ledger', 'notes', 'ملاحظات', 'textarea', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(930, 'probation-period-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(931, 'probation-period-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(932, 'probation-period-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(933, 'probation-period-ledger', 'fullName', 'اســــــــــــــــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(934, 'probation-period-ledger', 'confirmationDate', 'تاريخ التثبيت', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(935, 'probation-period-ledger', 'firstPeriodEndDate', 'مد فترة أولي تنتهي في', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(936, 'probation-period-ledger', 'secondPeriodEndDate', 'مد فترة ثانية تنتهي في', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(937, 'probation-period-ledger', 'notes', 'ملاحظات', 'textarea', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(938, 'internal-delegation-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(939, 'internal-delegation-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(940, 'internal-delegation-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(941, 'internal-delegation-ledger', 'fullName', 'اســــــــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(942, 'internal-delegation-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(943, 'internal-delegation-ledger', 'decisionNumber', 'رقم القرار', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(944, 'internal-delegation-ledger', 'decisionDate', 'تاريخة', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(945, 'internal-delegation-ledger', 'delegationFrom', 'من', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(946, 'internal-delegation-ledger', 'delegationTo', 'الي', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(947, 'internal-delegation-ledger', 'delegatedUnit', 'الجهة المنتدب اليها', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(948, 'internal-delegation-ledger', 'delegationReason', 'سبب الانتداب', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(949, 'internal-delegation-ledger', 'departureDate', 'تاريخ القيام', 'date', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(950, 'internal-delegation-ledger', 'returnDate', 'تاريخ العودة', 'date', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(951, 'internal-delegation-ledger', 'notes', 'ملاحظات', 'textarea', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(952, 'complaints-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(953, 'complaints-ledger', 'requestedData', 'البيـــــــــــــــــان المطلـــــــــــــــــــــــوب', 'textarea', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(954, 'complaints-ledger', 'dataDetails', 'تفصيـــــــــــــــــــلات البيـــــــــــــــــــــــان', 'textarea', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(955, 'complaints-ledger', 'notes', 'ملاحظــــــــــــــــــــــــات', 'textarea', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(956, 'evaluation-confirmation-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(957, 'evaluation-confirmation-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(958, 'evaluation-confirmation-ledger', 'batch', 'الدفعه', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(959, 'evaluation-confirmation-ledger', 'fullName', 'الاسم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(960, 'evaluation-confirmation-ledger', 'joiningDate', 'تاريخ الالتحاق بالادارة', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(961, 'evaluation-confirmation-ledger', 'workUnit', 'جهة عمله بالادارة', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(962, 'evaluation-confirmation-ledger', 'policeNumber', 'رقم الشرطة', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(963, 'evaluation-confirmation-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(964, 'evaluation-confirmation-ledger', 'serviceConfirmationDate', 'تاريخ التثبيت بالخدمه', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(965, 'evaluation-confirmation-ledger', 'confirmationDecisionDate', 'تاريخ صدور قرار التثبيت', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(966, 'promotions-assistants-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(967, 'promotions-assistants-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(968, 'promotions-assistants-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(969, 'promotions-assistants-ledger', 'fullName', 'اســــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(970, 'promotions-assistants-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(971, 'promotions-assistants-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(972, 'promotions-assistants-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(973, 'promotions-assistants-ledger', 'secretReport1', 'تقرير سري عن سنة', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(974, 'promotions-assistants-ledger', 'secretReport2', 'تقرير. سري عن سنة', 'number', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(975, 'promotions-assistants-ledger', 'promotionDate', 'تاريخ الترقية', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(976, 'promotions-assistants-ledger', 'decisionNumber', 'رقم القرار', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(977, 'promotions-deputies-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(978, 'promotions-deputies-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(979, 'promotions-deputies-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(980, 'promotions-deputies-ledger', 'fullName', 'اســــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(981, 'promotions-deputies-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(982, 'promotions-deputies-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(983, 'promotions-deputies-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(984, 'promotions-deputies-ledger', 'secretReport1', 'تقرير سري عن سنة', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(985, 'promotions-deputies-ledger', 'secretReport2', 'تقرير. سري عن سنة', 'number', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(986, 'promotions-deputies-ledger', 'promotionDate', 'تاريخ الترقية', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(987, 'promotions-deputies-ledger', 'decisionNumber', 'رقم القرار', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(988, 'promotion-training-groups-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(989, 'promotion-training-groups-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(990, 'promotion-training-groups-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(991, 'promotion-training-groups-ledger', 'fullName', 'الأســـــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(992, 'promotion-training-groups-ledger', 'groupType', 'نوع الفرقه', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(993, 'promotion-training-groups-ledger', 'startDate', 'تاريخ ابتداء الفرقة', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(994, 'promotion-training-groups-ledger', 'endDate', 'تاريخ إنتهاء الفرقة', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(995, 'promotion-training-groups-ledger', 'result', 'النتيجه', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(996, 'promotion-training-groups-ledger', 'notes', 'ملاحظــــــــات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(997, 'internal-transfers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(998, 'internal-transfers-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(999, 'internal-transfers-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1000, 'internal-transfers-ledger', 'fullName', 'اســــــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1001, 'internal-transfers-ledger', 'decisionNumber', 'رقم القرار', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1002, 'internal-transfers-ledger', 'fromUnit', 'الجهة المنقول منها', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1003, 'internal-transfers-ledger', 'toUnit', 'الجهة المنقول اليها', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1004, 'internal-transfers-ledger', 'transferDate', 'تاريخ النقل', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1005, 'internal-transfers-ledger', 'executionDate', 'تاريخ التنفيذ', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1006, 'internal-transfers-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1007, 'secret-reports-appeal-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1008, 'secret-reports-appeal-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1009, 'secret-reports-appeal-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1010, 'secret-reports-appeal-ledger', 'fullName', 'اســــــــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1011, 'secret-reports-appeal-ledger', 'previousReportGrade', 'درجة التقرير السري السابق', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1012, 'secret-reports-appeal-ledger', 'appealedReportGrade', 'درجة التقرير المتظلم منه', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1013, 'secret-reports-appeal-ledger', 'appealDate', 'تاريخ التظلم', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1014, 'secret-reports-appeal-ledger', 'appealResult', 'نتيجة التظلم', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1015, 'secret-reports-appeal-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1016, 'external-departments-transfers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1017, 'external-departments-transfers-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1018, 'external-departments-transfers-ledger', 'fullName', 'اســــــــــــم', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1019, 'external-departments-transfers-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1020, 'external-departments-transfers-ledger', 'decisionNumber', 'رقم القرار', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1021, 'external-departments-transfers-ledger', 'year', 'السنة', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1022, 'external-departments-transfers-ledger', 'transferReasons', 'اسباب النقل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1023, 'external-departments-transfers-ledger', 'toUnit', 'الجهة المنقول اليها', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1024, 'external-departments-transfers-ledger', 'transferDate', 'تاريخ النقل', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1025, 'postponed-promotions-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1026, 'postponed-promotions-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1027, 'postponed-promotions-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1028, 'postponed-promotions-ledger', 'fullName', 'اســــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1029, 'postponed-promotions-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1030, 'postponed-promotions-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1031, 'postponed-promotions-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1032, 'postponed-promotions-ledger', 'currentRankPromotionDate', 'تاريخ الترقية للدرجة الحالية', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1033, 'postponed-promotions-ledger', 'nextRankPromotionDate', 'تاريخ الترقية للدرجة الاعلى', 'date', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1034, 'postponed-promotions-ledger', 'postponementReason', 'سبب التخلف عن الترقية', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1035, 'postponed-promotions-ledger', 'notes', 'ملاحظات', 'textarea', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1036, 'officers-candidates-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1037, 'officers-candidates-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1038, 'officers-candidates-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1039, 'officers-candidates-ledger', 'fullName', 'الأســـــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1040, 'officers-candidates-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1041, 'officers-candidates-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1042, 'officers-candidates-ledger', 'decisionNumber', 'رقم القرار', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1043, 'officers-candidates-ledger', 'decisionDate', 'التاريخ', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1044, 'officers-candidates-ledger', 'batch', 'الدفعة', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1045, 'officers-candidates-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1046, 'assistants-candidates-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1047, 'assistants-candidates-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1048, 'assistants-candidates-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1049, 'assistants-candidates-ledger', 'fullName', 'الأســـــــم', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1050, 'assistants-candidates-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1051, 'assistants-candidates-ledger', 'decisionNumber', 'رقم القرار', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1052, 'assistants-candidates-ledger', 'notes', 'ملاحظات', 'textarea', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1053, 'secret-reports-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1054, 'secret-reports-ledger', 'fullName', 'اســــــــــــــــــــــــم', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1055, 'secret-reports-ledger', 'year', 'عام', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1056, 'secret-reports-ledger', 'rank', 'الدرجة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1057, 'secret-reports-ledger', 'policeNumber', 'رقم الشرطة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1058, 'educational-teams-officers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1059, 'educational-teams-officers-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1060, 'educational-teams-officers-ledger', 'fullName', 'الأســـــــم', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1061, 'educational-teams-officers-ledger', 'teamUnit', 'الوحدة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1062, 'educational-teams-officers-ledger', 'teamType', 'نوع الفرقة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1063, 'educational-teams-officers-ledger', 'location', 'مكانها', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1064, 'educational-teams-officers-ledger', 'durationFrom', 'من', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1065, 'educational-teams-officers-ledger', 'durationTo', 'الي', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1066, 'educational-teams-officers-ledger', 'result', 'النتيجة', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1067, 'educational-teams-officers-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1068, 'educational-teams-soldiers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1069, 'educational-teams-soldiers-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1070, 'educational-teams-soldiers-ledger', 'fullName', 'الأســـــــم', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1071, 'educational-teams-soldiers-ledger', 'teamUnit', 'الوحدة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1072, 'educational-teams-soldiers-ledger', 'teamType', 'نوع الفرقة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1073, 'educational-teams-soldiers-ledger', 'location', 'مكانها', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1074, 'educational-teams-soldiers-ledger', 'durationFrom', 'من', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1075, 'educational-teams-soldiers-ledger', 'durationTo', 'الي', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1076, 'educational-teams-soldiers-ledger', 'result', 'النتيجة', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1077, 'educational-teams-soldiers-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1078, 'educational-teams-assistants-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1079, 'educational-teams-assistants-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1080, 'educational-teams-assistants-ledger', 'fullName', 'الأســـــــم', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1081, 'educational-teams-assistants-ledger', 'teamUnit', 'الوحدة', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1082, 'educational-teams-assistants-ledger', 'teamType', 'نوع الفرقة', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1083, 'educational-teams-assistants-ledger', 'location', 'مكانها', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1084, 'educational-teams-assistants-ledger', 'durationFrom', 'من', 'date', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1085, 'educational-teams-assistants-ledger', 'durationTo', 'الي', 'date', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1086, 'educational-teams-assistants-ledger', 'result', 'النتيجة', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1087, 'educational-teams-assistants-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1088, 'assistants-officers-promotions-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1089, 'assistants-officers-promotions-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1090, 'assistants-officers-promotions-ledger', 'fullName', 'اســــــــــــم', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1091, 'assistants-officers-promotions-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1092, 'assistants-officers-promotions-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1093, 'assistants-officers-promotions-ledger', 'areef', 'عريف', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1094, 'assistants-officers-promotions-ledger', 'raqeeb', 'رقيب', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1095, 'assistants-officers-promotions-ledger', 'raqeebAwal', 'رقيب اول', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1096, 'assistants-officers-promotions-ledger', 'moaenThaleth', 'مساعد ثالث', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1097, 'assistants-officers-promotions-ledger', 'moaenThany', 'مساعد ثان', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1098, 'assistants-officers-promotions-ledger', 'moaenAwal', 'مساعد اول', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1099, 'conscripts-police-applications-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1100, 'conscripts-police-applications-ledger', 'fullName', 'الاسم', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1101, 'conscripts-police-applications-ledger', 'address', 'العنوان', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1102, 'conscripts-police-applications-ledger', 'politicalIssued', 'صادر سياسي', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1103, 'conscripts-police-applications-ledger', 'criminalIssued', 'صادر جنائي', 'text', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1104, 'conscripts-police-applications-ledger', 'politicalIncoming', 'وارد سياسي', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1105, 'conscripts-police-applications-ledger', 'criminalIncoming', 'وارد جنائي', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1106, 'conscripts-police-applications-ledger', 'politicalUrgent', 'استعجال سياسي', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1107, 'conscripts-police-applications-ledger', 'criminalUrgent', 'استعجال جنائي', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1108, 'drivers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1109, 'drivers-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1110, 'drivers-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1111, 'drivers-ledger', 'fullName', 'الاسم رباعيـاً', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1112, 'drivers-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1113, 'drivers-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1114, 'drivers-ledger', 'assignedWork', 'العمل المسند اليه', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1115, 'drivers-ledger', 'workUnit', 'جهة العمل', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1116, 'drivers-ledger', 'fahdSquadron', 'المدرعة فهد', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1117, 'drivers-ledger', 'heavyVehicles', 'سيارات ثقيلة', 'text', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1118, 'drivers-ledger', 'lightVehicles', 'سيارت خفيفة', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1119, 'drivers-ledger', 'motorcycle', 'موتوسيكل', 'text', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1120, 'drivers-ledger', 'squadronLocation', 'مكان انعقاد الفرقة', 'text', 12, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1121, 'drivers-ledger', 'durationFrom', 'من', 'date', 13, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1122, 'drivers-ledger', 'durationTo', 'إلي', 'date', 14, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1123, 'drivers-ledger', 'licenseNumber', 'رقم رخصة القيادة', 'text', 15, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1124, 'drivers-ledger', 'transferDate', 'تاريخ النقل لسلاح السائقين', 'date', 16, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1125, 'drivers-ledger', 'professionalAllowancePounds', 'جنيه', 'number', 17, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1126, 'drivers-ledger', 'professionalAllowancePiasters', 'قرش', 'number', 18, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1127, 'drivers-ledger', 'notes', 'ملاحظات', 'textarea', 19, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1128, 'emergency-leave-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1129, 'emergency-leave-ledger', 'rank', 'الرتبه', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1130, 'emergency-leave-ledger', 'fullName', 'الاســــــــــــم رباعــــــيا', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1131, 'emergency-leave-ledger', 'fromDate', 'من', 'date', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1132, 'emergency-leave-ledger', 'toDate', 'إلي', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1133, 'emergency-leave-ledger', 'notes', 'ملاحظات', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1134, 'sick-leave-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1135, 'sick-leave-ledger', 'rank', 'الرتبه', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1136, 'sick-leave-ledger', 'fullName', 'الاســــــــــــم رباعــــــيا', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1137, 'sick-leave-ledger', 'fromDate', 'من', 'date', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1138, 'sick-leave-ledger', 'toDate', 'إلي', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1139, 'sick-leave-ledger', 'notes', 'ملاحظات', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1140, 'annual-leave-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1141, 'annual-leave-ledger', 'rank', 'الرتبه', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1142, 'annual-leave-ledger', 'fullName', 'الاســــــــــــم رباعــــــيا', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1143, 'annual-leave-ledger', 'fromDate', 'من', 'date', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1144, 'annual-leave-ledger', 'toDate', 'إلي', 'date', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1145, 'annual-leave-ledger', 'notes', 'ملاحظات', 'textarea', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1146, 'outgoing-mail-ledger', 'letterSubject', 'الخطاب الصادر', 'text', 0, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1147, 'outgoing-mail-ledger', 'recipient', 'الجهة الصادر لها الخطاب', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1148, 'outgoing-mail-ledger', 'copybookNumber', 'رقم و صحفه دفتر الكوبيا', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1149, 'outgoing-mail-ledger', 'attachmentsCount', 'عدد المرفقات', 'number', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1150, 'outgoing-mail-ledger', 'letterSummary', 'ملخص الخطاب الصادر', 'textarea', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1151, 'outgoing-mail-ledger', 'senderDepartment', 'القلم الصادر منه الخطاب', 'text', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1152, 'outgoing-mail-ledger', 'repliedIncomingLetter', 'المكاتبة السابق ورودها المجاب عنها بالخطاب الصادر', 'text', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1153, 'outgoing-mail-ledger', 'urgencyCertificate', 'افادات الاستجعال', 'text', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1154, 'outgoing-mail-ledger', 'replyIncomingLetterNumber', 'رقم المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'text', 8, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1155, 'outgoing-mail-ledger', 'replyIncomingLetterDate', 'تاريخ المكاتبة الواردة ردًا علي الخطاب الصادر (خانة التسديد)', 'date', 9, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1156, 'outgoing-mail-ledger', 'replyRequired', 'مطلوب الرد أم لا؟', 'text', 10, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1157, 'outgoing-mail-ledger', 'notes', 'ملاحظات', 'textarea', 11, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1158, 'periodic-training-completion-ledger', 'rank', 'الرتبه', 'text', 0, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1159, 'periodic-training-completion-ledger', 'fullName', 'الأســـــــم رباعيـــــاً', 'text', 1, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1160, 'periodic-training-completion-ledger', 'workType', 'جهة أو نوع العمل', 'text', 2, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1161, 'periodic-training-completion-ledger', 'weapon', 'السلاح', 'text', 3, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1162, 'periodic-training-completion-ledger', 'firstShootingScore', 'الاولي 50 درجة', 'number', 4, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1163, 'periodic-training-completion-ledger', 'secondShootingScore', 'الثانية 50 درجة', 'number', 5, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1164, 'periodic-training-completion-ledger', 'totalShootingScore', 'المجموع', 'number', 6, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1165, 'periodic-training-completion-ledger', 'finalResult', 'النتيجة النهائية 100 درجة', 'number', 7, 0, '2025-12-27 14:20:52', '2025-12-27 14:20:52'),
	(1166, 'periodic-training-completion-ledger', 'generalEvaluation', 'التقدير العام للدورة', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1167, 'periodic-training-completion-ledger', 'firstBatchDate', 'التاريخ', 'date', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1168, 'periodic-training-completion-ledger', 'firstBatchScore', 'نتيجة المجموعة 50 درجة', 'number', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1169, 'periodic-training-completion-ledger', 'secondBatchDate', 'التاريخ', 'date', 11, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1170, 'periodic-training-completion-ledger', 'secondBatchScore', 'نتيجة المجموعة 50 درجة', 'number', 12, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1171, 'periodic-training-completion-ledger', 'thirdBatchDate', 'التاريخ', 'date', 13, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1172, 'periodic-training-completion-ledger', 'thirdBatchScore', 'نتيجة المجموعة 50 درجة', 'number', 14, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1173, 'periodic-training-completion-ledger', 'fourthBatchDate', 'التاريخ', 'date', 15, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1174, 'periodic-training-completion-ledger', 'fourthBatchScore', 'نتيجة المجموعة 50 درجة', 'number', 16, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1175, 'drivers-booklets-delivery-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1176, 'drivers-booklets-delivery-ledger', 'fullName', 'الاسم', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1177, 'drivers-booklets-delivery-ledger', 'address', 'العنوان', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1178, 'drivers-booklets-delivery-ledger', 'phoneNumber', 'رقم التليفون', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1179, 'drivers-booklets-delivery-ledger', 'isExported', 'تم التصدير او لا', 'text', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1180, 'drivers-booklets-delivery-ledger', 'politicalIssued', 'صادر سياسى', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1181, 'drivers-booklets-delivery-ledger', 'criminalIssued', 'صادر جنائى', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1182, 'drivers-booklets-delivery-ledger', 'politicalIncoming', 'وارد سياسى', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1183, 'drivers-booklets-delivery-ledger', 'criminalIncoming', 'وارد جنائى', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1184, 'drivers-booklets-delivery-ledger', 'recipient', 'المستلم', 'text', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1185, 'leave-balance-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1186, 'leave-balance-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1187, 'leave-balance-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1188, 'leave-balance-ledger', 'fullName', 'الاســـــــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1189, 'leave-balance-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1190, 'leave-balance-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1191, 'leave-balance-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1192, 'leave-balance-ledger', 'serviceEndDate', 'تاريخ نهاية الخدمة', 'date', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1193, 'leave-balance-ledger', 'terminationReason', 'سبب الإنهاء', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1194, 'leave-balance-ledger', 'entitled', 'المقرر', 'number', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1195, 'leave-balance-ledger', 'granted', 'الممنوح', 'number', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1196, 'leave-balance-ledger', 'remaining', 'الوفر', 'number', 11, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1197, 'leave-balance-ledger', 'received', 'المستلم', 'number', 12, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1198, 'leave-balance-ledger', 'receiptDate', 'تاريخ الإستلام', 'date', 13, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1199, 'leave-balance-ledger', 'notes', 'ملاحظات', 'textarea', 14, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1200, 'additional-salaries-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1201, 'additional-salaries-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1202, 'additional-salaries-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1203, 'additional-salaries-ledger', 'fullName', 'الاسم رباعياً', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1204, 'additional-salaries-ledger', 'salaryType', 'نوع الراتب', 'text', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1205, 'additional-salaries-ledger', 'salaryDate', 'تاريخ الحصول علي الراتب', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1206, 'additional-salaries-ledger', 'salaryPiasters', 'قرش', 'number', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1207, 'additional-salaries-ledger', 'salaryPounds', 'جنية', 'number', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1208, 'additional-salaries-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1209, 'professionals-additional-salaries-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1210, 'professionals-additional-salaries-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1211, 'professionals-additional-salaries-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1212, 'professionals-additional-salaries-ledger', 'fullName', 'اســــــــــــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1213, 'professionals-additional-salaries-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1214, 'professionals-additional-salaries-ledger', 'workUnit', 'جهة العمل', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1215, 'professionals-additional-salaries-ledger', 'salaryDate', 'تاريخ الحصول على الراتب', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1216, 'professionals-additional-salaries-ledger', 'salaryType', 'نوع الراتب', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1217, 'professionals-additional-salaries-ledger', 'annualSalaryAmount', 'فئة الراتب سنوياً', 'number', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1218, 'professionals-additional-salaries-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1219, 'foreign-ministry-secondment-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1220, 'foreign-ministry-secondment-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1221, 'foreign-ministry-secondment-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1222, 'foreign-ministry-secondment-ledger', 'fullName', 'اســــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1223, 'foreign-ministry-secondment-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1224, 'foreign-ministry-secondment-ledger', 'decisionNumber', 'رقم القرار', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1225, 'foreign-ministry-secondment-ledger', 'decisionDate', 'تاريخ القرار', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1226, 'foreign-ministry-secondment-ledger', 'secondmentStartDate', 'قيام', 'date', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1227, 'foreign-ministry-secondment-ledger', 'secondmentEndDate', 'العودة', 'date', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1228, 'foreign-ministry-secondment-ledger', 'notes', 'ملاحظات', 'textarea', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1229, 'hajj-umrah-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1230, 'hajj-umrah-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1231, 'hajj-umrah-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1232, 'hajj-umrah-ledger', 'fullName', 'اســـــــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1233, 'hajj-umrah-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1234, 'hajj-umrah-ledger', 'departureDate', 'القيام', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1235, 'hajj-umrah-ledger', 'returnDate', 'العودة', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1236, 'hajj-umrah-ledger', 'travelReason', 'سبب السفر', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1237, 'hajj-umrah-ledger', 'decisionNumber', 'رقم القرار', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1238, 'hajj-umrah-ledger', 'decisionDate', 'تاريخ القرار', 'date', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1239, 'judicial-follow-up-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1240, 'judicial-follow-up-ledger', 'fullName', 'الاسم', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1241, 'judicial-follow-up-ledger', 'rank', 'الدرجة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1242, 'judicial-follow-up-ledger', 'policeNumber', 'رقم الشرطة', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1243, 'judicial-follow-up-ledger', 'workUnit', 'جهة العمل', 'text', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1244, 'judicial-follow-up-ledger', 'reportNumber', 'رقم المحضر', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1245, 'judicial-follow-up-ledger', 'chargesDescription', 'وصف التهمة', 'textarea', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1246, 'judicial-follow-up-ledger', 'correspondenceNumber', 'رقم المكاتبة', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1247, 'judicial-follow-up-ledger', 'correspondenceDate', 'تاريخ المكاتبة', 'date', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1248, 'judicial-follow-up-ledger', 'judicialActions', 'التصرفات القضائية', 'textarea', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1249, 'judicial-follow-up-ledger', 'actionAuthority', 'جهة التصرف', 'text', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1250, 'judicial-follow-up-ledger', 'settlementNumber', 'رقم التسديد', 'text', 11, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1251, 'judicial-follow-up-ledger', 'settlementDate', 'تاريخ التسديد', 'date', 12, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1252, 'judicial-follow-up-ledger', 'notes', 'ملاحظــــــــات', 'textarea', 13, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1253, 'university-enrollment-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1254, 'university-enrollment-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1255, 'university-enrollment-ledger', 'fullName', 'الاســــــــــــم بالكامل رباعيا', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1256, 'university-enrollment-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1257, 'university-enrollment-ledger', 'hireDate', 'تاريخ التعيين', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1258, 'university-enrollment-ledger', 'academicQualification', 'المؤهل الدراسي المنتسب إليه', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1259, 'university-enrollment-ledger', 'approvalDate', 'تاريخ الموافقة علي الأنتساب', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1260, 'university-enrollment-ledger', 'enrollmentInstitution', 'جهة الانتساب', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1261, 'university-enrollment-ledger', 'academicYear', 'السنة الدراسية', 'select', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1262, 'university-enrollment-ledger', 'sector', 'القطاع', 'text', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1263, 'university-enrollment-ledger', 'healthInquiryNumber', 'الرقم الوارد باستعلام صحة الشهادة من الجامعة', 'text', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1264, 'promotions-soldiers-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1265, 'promotions-soldiers-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1266, 'promotions-soldiers-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1267, 'promotions-soldiers-ledger', 'fullName', 'اســــــــــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1268, 'promotions-soldiers-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1269, 'promotions-soldiers-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1270, 'promotions-soldiers-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1271, 'promotions-soldiers-ledger', 'secretReport1', 'تقرير سري عن سنة', 'number', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1272, 'promotions-soldiers-ledger', 'secretReport2', 'تقرير. سري عن سنة', 'number', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1273, 'promotions-soldiers-ledger', 'promotionDate', 'تاريخ الترقية', 'date', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1274, 'promotions-soldiers-ledger', 'decisionNumber', 'رقم القرار', 'text', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1275, 'service-termination-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1276, 'service-termination-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1277, 'service-termination-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1278, 'service-termination-ledger', 'fullName', 'اســــــم', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1279, 'service-termination-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1280, 'service-termination-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1281, 'service-termination-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1282, 'service-termination-ledger', 'terminationDecisionNumber', 'رقم قرار الإنهاء', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1283, 'service-termination-ledger', 'terminationDate', 'تاريخ الإنهاء', 'date', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1284, 'service-termination-ledger', 'terminationReason', 'سبب الانهاء', 'text', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1285, 'service-termination-retirement-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1286, 'service-termination-retirement-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1287, 'service-termination-retirement-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1288, 'service-termination-retirement-ledger', 'fullName', 'اســــــــــــم رباعيـــــا', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1289, 'service-termination-retirement-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1290, 'service-termination-retirement-ledger', 'serviceTerminationDate', 'تاريخ إنهاء الخدمة', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1291, 'service-termination-retirement-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1292, 'service-termination-retirement-ledger', 'decisionNumberAndDate', 'رقم القرار وتاريخة', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1293, 'service-termination-retirement-ledger', 'terminationReason', 'سبب الإنهـــــاء', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1294, 'service-termination-retirement-ledger', 'notes', 'ملاحظــــــات', 'textarea', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1295, 'service-termination-death-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1296, 'service-termination-death-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1297, 'service-termination-death-ledger', 'policeNumber', 'رقم الشرطة', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1298, 'service-termination-death-ledger', 'fullName', 'اســــــــــــم رباعيـــــا', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1299, 'service-termination-death-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1300, 'service-termination-death-ledger', 'serviceTerminationDate', 'تاريخ إنهاء الخدمة', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1301, 'service-termination-death-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1302, 'service-termination-death-ledger', 'decisionNumberAndDate', 'رقم القرار وتاريخة', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1303, 'service-termination-death-ledger', 'terminationReason', 'سبب الإنهـــــاء', 'text', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1304, 'service-termination-death-ledger', 'notes', 'ملاحظــــــات', 'textarea', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1305, 'service-termination-absence-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1306, 'service-termination-absence-ledger', 'rank', 'الدرجة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1307, 'service-termination-absence-ledger', 'policeNumber', 'رقم', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1308, 'service-termination-absence-ledger', 'fullName', 'اســــــــــــم رباعيــــــــا', 'text', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1309, 'service-termination-absence-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1310, 'service-termination-absence-ledger', 'hireDate', 'تاريخ التعيين', 'date', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1311, 'service-termination-absence-ledger', 'absenceDate', 'تاريخ الانقطاع عن العمل', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1312, 'service-termination-absence-ledger', 'firstWarningDate', 'تاريخ الإنذار الأول', 'date', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1313, 'service-termination-absence-ledger', 'secondWarningDate', 'تاريخ الإنذار الثاني', 'date', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1314, 'service-termination-absence-ledger', 'thirdWarningDate', 'تاريخ الإنذار الثالث', 'date', 9, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1315, 'service-termination-absence-ledger', 'memoDate', 'تاريخ تحرير المذكرة مرفق بها صورة الإنذارات', 'date', 10, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1316, 'service-termination-absence-ledger', 'ministryNotificationNumber', 'رقم إخطار الوزارة', 'text', 11, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1317, 'service-termination-absence-ledger', 'ministryNotificationDate', 'تاريخ إخطار الوزارة', 'date', 12, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1318, 'service-termination-absence-ledger', 'terminationDecisionNumber', 'رقم قرار إنهاء الخدمة', 'text', 13, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1319, 'service-termination-absence-ledger', 'terminationDecisionDate', 'تاريخ قرار إنهاء الخدمة', 'date', 14, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1320, 'service-termination-absence-ledger', 'implementationDate', 'تاريخ تنفيذ قرار الإنهاء', 'date', 15, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1321, 'service-termination-absence-ledger', 'notes', 'ملاحظات', 'textarea', 16, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1322, 'pensions-register-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1323, 'pensions-register-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1324, 'pensions-register-ledger', 'fullName', 'اســــــــــــم', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1325, 'pensions-register-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1326, 'pensions-register-ledger', 'serviceTerminationDate', 'تاريخ إنهاء الخدمة', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1327, 'pensions-register-ledger', 'terminationReason', 'سبب الإنهاء', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1328, 'pensions-register-ledger', 'workUnit', 'جهة العمل', 'text', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1329, 'pensions-register-ledger', 'notes', 'ملاحظات', 'textarea', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1330, 'evaluations-ledger', 'serialNumber', 'م', 'number', 0, 1, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1331, 'evaluations-ledger', 'policeNumber', 'رقم الشرطة', 'text', 1, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1332, 'evaluations-ledger', 'fullName', 'الاسم', 'text', 2, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1333, 'evaluations-ledger', 'hireDate', 'تاريخ التعيين', 'date', 3, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1334, 'evaluations-ledger', 'birthDate', 'تاريخ الميلاد', 'date', 4, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1335, 'evaluations-ledger', 'workUnit', 'جهة العمل', 'text', 5, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1336, 'evaluations-ledger', 'decisionDate', 'تاريخ صدور القرار', 'date', 6, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1337, 'evaluations-ledger', 'decision', 'القرار', 'text', 7, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53'),
	(1338, 'evaluations-ledger', 'notes', 'ملاحظات', 'textarea', 8, 0, '2025-12-27 14:20:53', '2025-12-27 14:20:53');
/*!40000 ALTER TABLE `ledger_fields` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.migrations
CREATE TABLE IF NOT EXISTS `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.migrations: 20 rows
DELETE FROM `migrations`;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
	(1, '0001_01_01_000000_create_users_table', 1),
	(2, '0001_01_01_000001_create_cache_table', 1),
	(3, '0001_01_01_000002_create_jobs_table', 1),
	(4, '2025_08_26_100418_add_two_factor_columns_to_users_table', 1),
	(5, '2025_11_24_105505_create_rank_categories_table', 1),
	(6, '2025_11_25_120652_create_ranks_table', 1),
	(7, '2025_11_27_082212_departments', 1),
	(8, '2025_11_27_100000_create_sub_departments_table', 1),
	(9, '2025_11_27_194000_create_personnel_table', 1),
	(10, '2025_11_29_224320_create_ledger_definitions_table', 1),
	(11, '2025_11_29_224433_create_ledger_fields_table', 1),
	(12, '2025_11_29_230108_create_ledger_entries_table', 1),
	(13, '2025_11_29_230205_create_ledger_entry_values_table', 1),
	(14, '2025_12_02_072421_create_person_records_table', 2),
	(15, '2025_12_06_173052_create_personnel_records_table', 2),
	(16, '2025_12_06_173652_create_personnel_record_attachments_table', 2),
	(17, '2025_12_06_220800_create_activity_log_table', 3),
	(18, '2025_12_06_220801_add_event_column_to_activity_log_table', 3),
	(19, '2025_12_06_220802_add_batch_uuid_column_to_activity_log_table', 3),
	(20, '2024_12_07_000000_add_department_and_status_to_users_table', 4),
	(22, '2025_12_27_151108_make_personnel_fields_nullable', 5),
	(24, '2025_12_27_190000_drop_permission_tables_if_exist', 6),
	(25, '2025_12_27_182517_create_permission_tables', 7),
	(26, '2025_12_27_183121_add_display_name_to_permissions_and_roles_tables', 7);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.model_has_permissions
CREATE TABLE IF NOT EXISTS `model_has_permissions` (
  `permission_id` bigint unsigned NOT NULL,
  `model_type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`model_id`,`model_type`),
  KEY `model_has_permissions_model_id_model_type_index` (`model_id`,`model_type`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.model_has_permissions: 0 rows
DELETE FROM `model_has_permissions`;
/*!40000 ALTER TABLE `model_has_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `model_has_permissions` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.model_has_roles
CREATE TABLE IF NOT EXISTS `model_has_roles` (
  `role_id` bigint unsigned NOT NULL,
  `model_type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `model_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`role_id`,`model_id`,`model_type`),
  KEY `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.model_has_roles: 0 rows
DELETE FROM `model_has_roles`;
/*!40000 ALTER TABLE `model_has_roles` DISABLE KEYS */;
INSERT INTO `model_has_roles` (`role_id`, `model_type`, `model_id`) VALUES
	(1, 'App\\Models\\User', 1);
/*!40000 ALTER TABLE `model_has_roles` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.password_reset_tokens
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.password_reset_tokens: 0 rows
DELETE FROM `password_reset_tokens`;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.permissions
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `guard_name` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=MyISAM AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.permissions: 53 rows
DELETE FROM `permissions`;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` (`id`, `name`, `display_name`, `guard_name`, `created_at`, `updated_at`) VALUES
	(1, 'view-dashboard', 'عرض لوحة التحكم', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(2, 'view-rank-overview', 'عرض نظرة عامة على الدرجات', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(3, 'view-department-overview', 'عرض نظرة عامة على الأقسام', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(4, 'manage-ranks', 'إدارة الدرجات', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(5, 'manage-departments', 'إدارة الأقسام', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(6, 'add-personnel', 'إضافة فرد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(7, 'view-personnel', 'عرض الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(8, 'edit-personnel', 'تعديل بيانات الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(9, 'delete-personnel', 'حذف الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(10, 'view-personnel-details', 'عرض التفاصيل الكاملة للأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(11, 'search-personnel', 'البحث في الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(12, 'view-person-records', 'عرض سجلات الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(13, 'add-person-records', 'إضافة سجلات الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(14, 'edit-person-records', 'تعديل سجلات الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(15, 'delete-person-records', 'حذف سجلات الأفراد', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(16, 'view-attachments', 'عرض المرفقات', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(17, 'download-attachments', 'تحميل المرفقات', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(18, 'delete-attachments', 'حذف المرفقات', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(19, 'view-ledgers', 'عرض الدفاتر', 'web', '2025-12-27 20:13:50', '2025-12-27 20:13:50'),
	(20, 'view-ledger-entries', 'عرض قيود الدفاتر', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(21, 'add-ledger-entries', 'إضافة قيود الدفاتر', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(22, 'edit-ledger-entries', 'تعديل قيود الدفاتر', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(23, 'delete-ledger-entries', 'حذف قيود الدفاتر', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(24, 'view-reports', 'عرض التقارير', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(25, 'generate-reports', 'إنشاء التقارير', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(26, 'print-reports', 'طباعة التقارير', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(27, 'export-data', 'تصدير البيانات', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(28, 'view-activity-logs', 'عرض سجلات النشاط', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(29, 'filter-activity-logs', 'تصفية سجلات النشاط', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(30, 'view-users', 'عرض المستخدمين', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(31, 'add-users', 'إضافة مستخدمين', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(32, 'edit-users', 'تعديل المستخدمين', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(33, 'delete-users', 'حذف المستخدمين', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(34, 'toggle-user-status', 'تفعيل/تعطيل المستخدمين', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(35, 'view-roles', 'عرض الأدوار', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(36, 'add-roles', 'إضافة أدوار', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(37, 'edit-roles', 'تعديل الأدوار', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(38, 'delete-roles', 'حذف الأدوار', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(39, 'assign-permissions', 'تعيين الصلاحيات', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(40, 'system-settings', 'إعدادات النظام', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51'),
	(41, 'manage-backup', 'إدارة النسخ الاحتياطي', 'web', '2025-12-27 20:13:51', '2025-12-27 20:13:51');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.person_records
CREATE TABLE IF NOT EXISTS `person_records` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.person_records: 0 rows
DELETE FROM `person_records`;
/*!40000 ALTER TABLE `person_records` DISABLE KEYS */;
/*!40000 ALTER TABLE `person_records` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.personnel
CREATE TABLE IF NOT EXISTS `personnel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rank_id` bigint unsigned DEFAULT NULL,
  `police_number` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `hire_date` date DEFAULT NULL,
  `image` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `assigned_work` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `sub_department_id` bigint unsigned DEFAULT NULL,
  `officer_candidate_nominee` tinyint(1) NOT NULL DEFAULT '0',
  `batch_number` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `seniority_order` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `seniority_graduation_year` int DEFAULT NULL,
  `seniority_additional_field` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `insurance_number` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `confirmation_decision_date` date DEFAULT NULL,
  `first_extension` tinyint(1) NOT NULL DEFAULT '0',
  `second_extension` tinyint(1) NOT NULL DEFAULT '0',
  `confirmation_date_after_extension` date DEFAULT NULL,
  `military_trustees` tinyint(1) NOT NULL DEFAULT '0',
  `trustees_appointment` date DEFAULT NULL,
  `trustees_batch_number` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trustees_seniority_order` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trustees_seniority_graduation_year` int DEFAULT NULL,
  `trustees_seniority_additional_field` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trustees_confirmation_date` date DEFAULT NULL,
  `trustees_first_extension` tinyint(1) NOT NULL DEFAULT '0',
  `trustees_second_extension` tinyint(1) NOT NULL DEFAULT '0',
  `trustees_confirmation_after_extension` date DEFAULT NULL,
  `job_notes` text COLLATE utf8mb4_unicode_ci,
  `national_id` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mother_name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birth_place` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `governorate_id` bigint unsigned DEFAULT NULL,
  `gender` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `religion` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `marital_status` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `children_count` int NOT NULL DEFAULT '0',
  `phone1` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone2` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `blood_type` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detailed_address` text COLLATE utf8mb4_unicode_ci,
  `id_card_image` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `personnel_rank_id_foreign` (`rank_id`),
  KEY `personnel_department_id_foreign` (`department_id`),
  KEY `personnel_sub_department_id_foreign` (`sub_department_id`),
  KEY `personnel_governorate_id_foreign` (`governorate_id`)
) ENGINE=MyISAM AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.personnel: 3 rows
DELETE FROM `personnel`;
/*!40000 ALTER TABLE `personnel` DISABLE KEYS */;
INSERT INTO `personnel` (`id`, `name`, `rank_id`, `police_number`, `birth_date`, `hire_date`, `image`, `assigned_work`, `department_id`, `sub_department_id`, `officer_candidate_nominee`, `batch_number`, `seniority_order`, `seniority_graduation_year`, `seniority_additional_field`, `insurance_number`, `confirmation_decision_date`, `first_extension`, `second_extension`, `confirmation_date_after_extension`, `military_trustees`, `trustees_appointment`, `trustees_batch_number`, `trustees_seniority_order`, `trustees_seniority_graduation_year`, `trustees_seniority_additional_field`, `trustees_confirmation_date`, `trustees_first_extension`, `trustees_second_extension`, `trustees_confirmation_after_extension`, `job_notes`, `national_id`, `mother_name`, `birth_place`, `governorate_id`, `gender`, `religion`, `marital_status`, `children_count`, `phone1`, `phone2`, `blood_type`, `detailed_address`, `id_card_image`, `created_at`, `updated_at`) VALUES
	(1, 'محمود مدحت فاروق', NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, 'male', 'muslim', 'single', 0, NULL, NULL, NULL, NULL, NULL, '2025-12-27 17:50:53', '2025-12-27 17:50:53'),
	(2, 'علي عمر سيد', 6, NULL, NULL, '2004-12-28', NULL, NULL, 1, 2, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, 'male', 'muslim', 'single', 0, NULL, NULL, NULL, NULL, NULL, '2025-12-27 17:51:24', '2025-12-28 06:08:08');
/*!40000 ALTER TABLE `personnel` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.personnel_record_attachments
CREATE TABLE IF NOT EXISTS `personnel_record_attachments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `personnel_record_id` bigint unsigned NOT NULL,
  `file_name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stored_name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int NOT NULL,
  `file_url` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `compressed_size` int NOT NULL,
  `is_compressed` enum('true','false') COLLATE utf8mb4_unicode_ci NOT NULL,
  `storage_path` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `personnel_record_attachments_personnel_record_id_foreign` (`personnel_record_id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.personnel_record_attachments: 1 rows
DELETE FROM `personnel_record_attachments`;
/*!40000 ALTER TABLE `personnel_record_attachments` DISABLE KEYS */;
INSERT INTO `personnel_record_attachments` (`id`, `personnel_record_id`, `file_name`, `stored_name`, `file_type`, `file_size`, `file_url`, `compressed_size`, `is_compressed`, `storage_path`, `created_at`, `updated_at`) VALUES
	(1, 4, '4_3_2_1_merged.pdf', '3b31cb59-8559-46b1-9d9d-b29b9ae064b5.dat', 'application/pdf', 61455712, '', 4139248, 'true', 'personnel_records/1/6-police/3b31cb59-8559-46b1-9d9d-b29b9ae064b5.dat', '2025-12-07 00:28:46', '2025-12-07 00:28:46');
/*!40000 ALTER TABLE `personnel_record_attachments` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.personnel_records
CREATE TABLE IF NOT EXISTS `personnel_records` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `personnel_id` bigint unsigned NOT NULL,
  `record_type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `personnel_records_personnel_id_foreign` (`personnel_id`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.personnel_records: 4 rows
DELETE FROM `personnel_records`;
/*!40000 ALTER TABLE `personnel_records` DISABLE KEYS */;
INSERT INTO `personnel_records` (`id`, `personnel_id`, `record_type`, `description`, `created_at`, `updated_at`) VALUES
	(1, 1, 'peace-keeping', '', '2025-12-06 17:08:19', '2025-12-06 17:08:19'),
	(2, 1, 'peace-keeping', '', '2025-12-06 17:16:33', '2025-12-06 17:16:33'),
	(3, 1, 'sick-leave', '', '2025-12-06 17:21:18', '2025-12-06 17:21:18'),
	(4, 1, '6-police', '', '2025-12-06 19:52:50', '2025-12-06 19:52:50');
/*!40000 ALTER TABLE `personnel_records` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.rank_categories
CREATE TABLE IF NOT EXISTS `rank_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.rank_categories: 4 rows
DELETE FROM `rank_categories`;
/*!40000 ALTER TABLE `rank_categories` DISABLE KEYS */;
INSERT INTO `rank_categories` (`id`, `title`, `icon`, `color`, `created_at`, `updated_at`) VALUES
	(1, 'امناء الشرطة', '', '', NULL, NULL),
	(2, 'مراقبو الشرطة', '', '', NULL, NULL),
	(3, 'مساعدو الشرطة', '', '', NULL, NULL),
	(4, 'معاونو الشرطة', '', '', NULL, NULL);
/*!40000 ALTER TABLE `rank_categories` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.ranks
CREATE TABLE IF NOT EXISTS `ranks` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rank_category_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ranks_rank_category_id_foreign` (`rank_category_id`)
) ENGINE=MyISAM AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.ranks: 19 rows
DELETE FROM `ranks`;
/*!40000 ALTER TABLE `ranks` DISABLE KEYS */;
INSERT INTO `ranks` (`id`, `title`, `color`, `icon`, `rank_category_id`, `created_at`, `updated_at`) VALUES
	(1, 'امبن ممتاز اول', '#3b82f6', 'ranks/IjhbJdDaUL4kvvcJsT5PlkhBMz7h1lZxfPaXNino.svg', 1, '2025-11-30 15:25:18', '2025-11-30 15:25:18'),
	(2, 'امبن ممتاز ثان', '#3b82f6', 'ranks/Qs0IxfkEGejLNKJhXefguVkaHijdPYZbwz1rpN3P.svg', 1, '2025-11-30 15:25:52', '2025-11-30 15:25:52'),
	(3, 'امبن ممتاز', '#3b82f6', 'ranks/RF7wMcSGew3fWYXn0BBCvuTzMaRcXbn9BNzzbGsf.svg', 1, '2025-11-30 15:26:20', '2025-11-30 15:26:20'),
	(4, 'امين شرطة اول', '#3b82f6', 'ranks/cnzt5y7wk2GKOTkpYF2ZBvwTSWLMqfrTFvXCoyza.svg', 1, '2025-11-30 15:28:21', '2025-11-30 15:28:21'),
	(5, 'امين شرطة ثان', '#3b82f6', 'ranks/54Vjs7Btr9chFme5eoY7yrDmwNCMDeBv3tMofUEN.svg', 1, '2025-11-30 15:28:41', '2025-11-30 15:28:41'),
	(6, 'امين شرطة ثالث', '#3b82f6', 'ranks/bJiPtsRjFktYTF89d6O1Ac4yKmz6LhRjtvE2dS9a.svg', 1, '2025-11-30 15:29:04', '2025-11-30 15:29:04'),
	(7, 'مراقب شرطة اول', '#3b82f6', 'ranks/VS8KiWIXkD5CZ5PKFKKS8NS3Cjfmk9ThDurOqjLa.svg', 2, '2025-11-30 15:31:37', '2025-11-30 15:31:37'),
	(8, 'مراقب شرطة ثان', '#3b82f6', 'ranks/OoR6AQ0lWIzf0Uwwr2N2OjsqpGgXqRK4envqOLKm.svg', 2, '2025-11-30 15:31:51', '2025-11-30 15:31:51'),
	(9, 'مراقب شرطة ثالث', '#3b82f6', 'ranks/f5XXgDWjAKa0sMZCiP7bMt3qU2nM3pf34Z7x3sTJ.svg', 2, '2025-11-30 15:32:05', '2025-11-30 15:32:05'),
	(10, 'مراقب شرطة ممتاز', '#3b82f6', 'ranks/9OC9ppwripRCQU6WmXeSLATZQG1PL6U0OPYQvhCG.svg', 2, '2025-11-30 15:32:36', '2025-11-30 15:32:36'),
	(11, 'مساعد شرطة اول', '#3b82f6', 'ranks/GMvHpEIQyfIQQT1CyPBjpmAsl4iLef5OT0C03scU.svg', 3, '2025-11-30 15:33:31', '2025-11-30 15:33:31'),
	(12, 'مساعد شرطة ثان', '#3b82f6', 'ranks/FeLrO3qccfQrkS5FBQwJrwG8ulqAuX6Q566tOcJW.svg', 3, '2025-11-30 15:33:44', '2025-11-30 15:33:44'),
	(13, 'مساعد شرطة ثالث', '#3b82f6', 'ranks/wOwp0C5ptZffRxjsvz4VYkrTH1clfEeT6sqHCy8C.svg', 3, '2025-11-30 15:33:58', '2025-11-30 15:33:58'),
	(14, 'مساعد شرطة ممتاز', '#3b82f6', 'ranks/4PzrzVlGlTgbJEySeUljX79CnCMevigxE74goqH6.svg', 3, '2025-11-30 15:34:34', '2025-11-30 15:34:34'),
	(15, 'معاون امن اول', '#3b82f6', 'ranks/Ya3mPzNOXAX3AsJtrl90DL7D2rYUKV2xmwniWKRg.svg', 4, '2025-11-30 15:36:41', '2025-11-30 15:36:41'),
	(16, 'معاون امن ثان', '#3b82f6', 'ranks/PLiGmAkHTxVfQuHUpZDhYivxCCZKoHRY6QAvkQDw.svg', 4, '2025-11-30 15:36:58', '2025-11-30 15:36:58'),
	(17, 'معاون امن ثالث', '#3b82f6', 'ranks/Qi2wf7SzBgs8UWiED90TVUOHb73c4LvT8NpQUHGa.svg', 4, '2025-11-30 15:37:10', '2025-11-30 15:37:10'),
	(18, 'معاون امن ممتاز اول', '#3b82f6', 'ranks/t98bCSQfSnYEAepDovIwdITuUDii1zU9Lbwx3OhE.svg', 4, '2025-11-30 15:37:23', '2025-11-30 15:37:23'),
	(19, 'معاون امن ممتاز ثان', '#3b82f6', 'ranks/Y3HFXeUbJIJpyebkp1JPtbTAQvui4JfirZhSkm0b.svg', 4, '2025-11-30 15:37:37', '2025-11-30 15:37:37');
/*!40000 ALTER TABLE `ranks` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.role_has_permissions
CREATE TABLE IF NOT EXISTS `role_has_permissions` (
  `permission_id` bigint unsigned NOT NULL,
  `role_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`role_id`),
  KEY `role_has_permissions_role_id_foreign` (`role_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.role_has_permissions: 74 rows
DELETE FROM `role_has_permissions`;
/*!40000 ALTER TABLE `role_has_permissions` DISABLE KEYS */;
INSERT INTO `role_has_permissions` (`permission_id`, `role_id`) VALUES
	(1, 1),
	(1, 2),
	(2, 1),
	(2, 2),
	(3, 1),
	(3, 2),
	(4, 1),
	(5, 1),
	(6, 1),
	(7, 1),
	(7, 2),
	(8, 1),
	(9, 1),
	(10, 1),
	(10, 2),
	(11, 1),
	(11, 2),
	(12, 1),
	(12, 2),
	(13, 1),
	(14, 1),
	(15, 1),
	(16, 1),
	(16, 2),
	(17, 1),
	(17, 2),
	(18, 1),
	(19, 1),
	(19, 2),
	(20, 1),
	(20, 2),
	(21, 1),
	(22, 1),
	(23, 1),
	(24, 1),
	(24, 2),
	(25, 1),
	(26, 1),
	(26, 2),
	(27, 1),
	(28, 1),
	(28, 2),
	(29, 1),
	(30, 1),
	(31, 1),
	(32, 1),
	(33, 1),
	(34, 1),
	(35, 1),
	(36, 1),
	(37, 1),
	(38, 1),
	(39, 1),
	(40, 1),
	(41, 1);
/*!40000 ALTER TABLE `role_has_permissions` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `guard_name` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.roles: 0 rows
DELETE FROM `roles`;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` (`id`, `name`, `display_name`, `guard_name`, `created_at`, `updated_at`, `description`) VALUES
	(1, 'officer', 'ضابط', 'web', '2025-12-27 20:17:55', '2025-12-27 20:17:55', NULL),
	(2, 'soldier', 'عسكري', 'web', '2025-12-27 20:17:55', '2025-12-27 20:17:55', NULL);
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.sessions
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.sessions: 1 rows
DELETE FROM `sessions`;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
	('4zOdvFpAjgK7J6OwOTgXrxGrbpbJZF8Ah2akplFO', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 'YTo0OntzOjY6Il90b2tlbiI7czo0MDoiZmZOQm9sZ0gwUkVwQzhZcnI3YWpvbDBXOW5yYjMwY3RYUnkwRHVkNSI7czozOiJ1cmwiO2E6MTp7czo4OiJpbnRlbmRlZCI7czozODoiaHR0cDovLzEyNy4wLjAuMTo4MDAwL3BlcnNvbm5lbC92aWV3LzIiO31zOjk6Il9wcmV2aW91cyI7YToyOntzOjM6InVybCI7czoyNzoiaHR0cDovLzEyNy4wLjAuMTo4MDAwL2xvZ2luIjtzOjU6InJvdXRlIjtzOjU6ImxvZ2luIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1766944226),
	('AAhGAPcB8Elj0q6EF93OXpO7CdXIM4p1bWYzdE7t', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 'YTo0OntzOjY6Il90b2tlbiI7czo0MDoick4xNGRWQWcwbGhaN3EyaVdRdWJrQTlWTGI5NnZUWFA0UnpWdWptUyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fXM6MzoidXJsIjthOjE6e3M6ODoiaW50ZW5kZWQiO3M6MzE6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9kYXNoYm9hcmQiO319', 1766908853),
	('pp67AjXx8mt3op4xDzbZ1YjeACoawG2uuJYyA2hr', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 'YTo0OntzOjY6Il90b2tlbiI7czo0MDoiUXMxT1RCNXpJRTdXTlh4eVd0U2RMaUVPS1VXaG9VT1F4azNFSEtrSyI7czozOiJ1cmwiO2E6MTp7czo4OiJpbnRlbmRlZCI7czozODoiaHR0cDovLzEyNy4wLjAuMTo4MDAwL3BlcnNvbm5lbD9yYW5rPTEiO31zOjk6Il9wcmV2aW91cyI7YToyOntzOjM6InVybCI7czozODoiaHR0cDovLzEyNy4wLjAuMTo4MDAwL3BlcnNvbm5lbD9yYW5rPTEiO3M6NToicm91dGUiO3M6MTM6InBlcnNvbnMuaW5kZXgiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19', 1766907866),
	('WxZT4GlIwr6qINxYgKhc4GqJ2XzvzZLftuuL6Z8n', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiRUwzYnJsWjFUUVltZzhhblhUeFlabUhibXptTUVMREQ3TkJSaGlOUSI7czozOiJ1cmwiO2E6MDp7fXM6OToiX3ByZXZpb3VzIjthOjI6e3M6MzoidXJsIjtzOjg0OiJodHRwOi8vMTI3LjAuMC4xOjgwMDAvcGVyc29uLXJlY29yZHMvYXR0YWNobWVudHM/cGVyc29ubmVsX2lkPTImcmVjb3JkX3R5cGU9Ni1wb2xpY2UiO3M6NToicm91dGUiO3M6MjY6InBlcnNvbi1yZWNvcmRzLmF0dGFjaG1lbnRzIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTt9', 1766918546);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.sub_departments
CREATE TABLE IF NOT EXISTS `sub_departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sub_departments_department_id_foreign` (`department_id`)
) ENGINE=MyISAM AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.sub_departments: 2 rows
DELETE FROM `sub_departments`;
/*!40000 ALTER TABLE `sub_departments` DISABLE KEYS */;
INSERT INTO `sub_departments` (`id`, `name`, `department_id`, `created_at`, `updated_at`) VALUES
	(1, 'الشئون الادارية', 1, '2025-11-30 15:50:14', '2025-11-30 15:50:14'),
	(2, 'المركز الاول', 1, '2025-11-30 15:50:21', '2025-11-30 15:50:21'),
	(3, 'إ.التدريب', 1, NULL, NULL),
	(4, 'الاتصال', 1, NULL, NULL),
	(5, 'الاشغال', 1, NULL, NULL),
	(6, 'الامن', 1, NULL, NULL),
	(7, 'السائقين', 1, NULL, NULL),
	(8, 'السجن', 1, NULL, NULL),
	(9, 'السلاح', 1, NULL, NULL),
	(10, 'العهده', 1, NULL, NULL),
	(11, 'العلاقات', 1, NULL, NULL),
	(12, 'الفرن', 1, NULL, NULL),
	(13, 'المالية', 1, NULL, NULL),
	(14, 'المعهد', 1, NULL, NULL),
	(15, 'المركز الاول', 1, NULL, NULL),
	(16, 'المركز الثانى', 1, NULL, NULL),
	(17, 'المركز الثالث', 1, NULL, NULL),
	(18, 'المركز الرابع', 1, NULL, NULL),
	(19, 'المركز الخامس', 1, NULL, NULL),
	(20, 'المطبخ', 1, NULL, NULL),
	(21, 'المدير', 1, NULL, NULL),
	(22, 'انتداب', 1, NULL, NULL),
	(23, 'انتداب الكهرباء', 1, NULL, NULL),
	(24, 'التجنيد', 1, NULL, NULL),
	(25, 'الحملة', 1, NULL, NULL),
	(26, 'الحملة ( افراد جدد)', 1, NULL, NULL),
	(27, 'ش.إدارية', 1, NULL, NULL),
	(28, 'ش.ضباط', 1, NULL, NULL),
	(29, 'الوكلاء', 1, NULL, NULL);
/*!40000 ALTER TABLE `sub_departments` ENABLE KEYS */;

-- Dumping structure for table police-personal-sys.users
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `two_factor_secret` text COLLATE utf8mb4_unicode_ci,
  `two_factor_recovery_codes` text COLLATE utf8mb4_unicode_ci,
  `two_factor_confirmed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table police-personal-sys.users: 1 rows
DELETE FROM `users`;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` (`id`, `name`, `email`, `department`, `status`, `email_verified_at`, `password`, `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
	(1, 'Mahmoud Medhat', 'mahmoud@example.com', NULL, 'active', NULL, '$2y$12$CK2XBhbzuK79G4duPQxele9lMwuw.Xam.F7W2N7.CHSO9EL2cQ1JW', NULL, NULL, NULL, 'J3g2bA1VghMTE2zzGYgDRxdAeXTyFs8UErMVlQSdGwcn1wZWT9U2nKTQlocr', '2025-11-29 21:20:24', '2025-12-27 19:58:52'),
	(2, 'smsm elsayed', 'test@example.com', NULL, 'active', NULL, '$2y$12$rllJSHGTYR.lUiguMOHJbO8PxLrkxe9DN9JYz/CmyeY6RBIYNHQEi', NULL, NULL, NULL, NULL, '2025-12-27 14:41:47', '2025-12-27 14:41:47');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
