# Imported as-is from the legacy AWS account that ran nightly CSV exports
# before the audit export bucket in ../main.tf replaced it. The account is
# being decommissioned; this file exists so the remaining resources are
# reviewed and tracked until they are destroyed. Do not extend it.

terraform {
  required_version = ">= 1.9.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

provider "aws" {
  alias  = "legacy"
  region = "eu-west-1"
}

variable "legacy_vpc_id" {
  type        = string
  description = "VPC of the legacy export account"
}

variable "legacy_db_password" {
  type        = string
  sensitive   = true
  description = "Password of the legacy export database, read from the secrets manager at apply time"
}

resource "aws_security_group" "legacy_export_host" {
  provider    = aws.legacy
  name        = "legacy-export-host"
  description = "Export host of the legacy account"
  vpc_id      = var.legacy_vpc_id

  ingress {
    description = "SSH for the export operators"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "legacy_exports" {
  provider               = aws.legacy
  identifier             = "legacy-exports"
  engine                 = "postgres"
  engine_version         = "14.12"
  instance_class         = "db.t3.small"
  allocated_storage      = 20
  username               = "exports"
  password               = var.legacy_db_password
  vpc_security_group_ids = [aws_security_group.legacy_export_host.id]
  skip_final_snapshot    = true
}
