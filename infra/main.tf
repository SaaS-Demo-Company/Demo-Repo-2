terraform {
  required_version = ">= 1.9.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

variable "environment" {
  type        = string
  description = "Deployment environment (staging or production)"
}

variable "db_subnet_group_name" {
  type        = string
  description = "Private DB subnet group name"
}

variable "kms_key_arn" {
  type        = string
  description = "KMS key ARN for encrypting storage at rest"
}

resource "aws_s3_bucket" "audit_exports" {
  bucket = "demo-repo-2-${var.environment}-audit-exports"
}

resource "aws_s3_bucket_public_access_block" "audit_exports" {
  bucket = aws_s3_bucket.audit_exports.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "audit_exports" {
  bucket = aws_s3_bucket.audit_exports.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = var.kms_key_arn
    }
  }
}

resource "aws_db_instance" "shortener" {
  identifier                  = "demo-repo-2-${var.environment}-pg"
  engine                      = "postgres"
  engine_version              = "16.4"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  storage_encrypted           = true
  kms_key_id                  = var.kms_key_arn
  publicly_accessible         = false
  manage_master_user_password = true
  username                    = "shortener_app"
  db_subnet_group_name        = var.db_subnet_group_name
  backup_retention_period     = 14
  deletion_protection         = true
  skip_final_snapshot         = false
}
