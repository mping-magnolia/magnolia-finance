# Magnolia-Finance Tool Specification Document

**Document ID:** TOOL-SPEC-001
**Version:** 1.0.0
**Created:** January 27, 2026
**Status:** Draft
**Author:** Magnolia Finance Development Team

## 1. Executive Summary

This document defines the full scope, specifications, and implementation requirements for all financial tool modules in the Magnolia-Finance platform. It serves as the authoritative reference for Phase 2-3 of the development roadmap, ensuring comprehensive coverage of all financial operations required for production readiness.

The Magnolia-Finance platform currently has **7 empty tool directories** that must be fully implemented to achieve production status. This specification document defines the complete scope, requirements, interfaces, and deliverables for each module.

### 1.1 Empty Directories Identified

| Directory | Status | Priority | Estimated Effort |
|-----------|--------|----------|------------------|
| `src/tools/accounts` | Empty | P0-Critical | 3 weeks |
| `src/tools/banking` | Empty | P0-Critical | 2 weeks |
| `src/tools/budgeting` | Empty | P1-High | 2 weeks |
| `src/tools/expenses` | Empty | P0-Critical | 2 weeks |
| `src/tools/invoicing` | Empty | P0-Critical | 2 weeks |
| `src/tools/payroll` | Empty | P1-High | 2 weeks |
| `src/tools/reporting` | Empty | P1-High | 2 weeks |

### 1.2 Module Dependencies

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Magnolia-Finance Tool Dependencies                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐           │
│  │ ACCOUNTS │────▶│ BANKING  │────▶│ EXPENSES │────▶│ REPORTING│           │
│  └──────────┘     └──────────┘     └──────────┘     └──────────┘           │
│       │               │               │                                    │
│       ▼               ▼               ▼                                    │
│  ┌──────────────────────────────────────────────────────┐                  │
│  │                    SHARED SERVICES                    │                  │
│  │  • Database Schema    • Encryption    • Validation   │                  │
│  │  • Money Utilities    • Logging       • AuthZ        │                  │
│  └──────────────────────────────────────────────────────┘                  │
│       │               │               │               │                    │
│       ▼               ▼               ▼               ▼                    │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐           │
│  │BUDGETING │◀───▶│INVOICING │◀───▶│ PAYROLL  │     │          │           │
│  └──────────┘     └──────────┘     └──────────┘     └──────────┘           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 2. Accounts Module Specification

### 2.1 Module Overview

**Directory:** `src/tools/accounts/`
**Priority:** P0-Critical
**Estimated Effort:** 3 weeks
**Dependencies:** `src/tools/shared/`, `src/auth/`

### 2.2 Purpose and Scope

The Accounts module serves as the foundational ledger system for the entire Magnolia-Finance platform. It implements the core accounting engine, managing chart of accounts, double-entry bookkeeping, account hierarchies, and financial data integrity.

### 2.3 Functional Requirements

#### 2.3.1 Chart of Accounts Management

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| ACC-001 | Create, read, update, delete (CRUD) accounts | P0 | All CRUD operations functional with validation |
| ACC-002 | Support account types (Asset, Liability, Equity, Revenue, Expense) | P0 | 5 account types supported with proper categorization |
| ACC-003 | Implement account hierarchies with parent-child relationships | P0 | Nested hierarchy depth up to 10 levels |
| ACC-004 | Enable account numbering with configurable prefixes | P0 | Configurable numbering scheme support |
| ACC-005 | Support account categories and subcategories | P1 | Category tree with unlimited nesting |
| ACC-006 | Implement account status (Active, Inactive, Suspended) | P1 | Status transitions audited |
| ACC-007 | Enable account templates for common chart of accounts | P1 | 10+ pre-built templates (GAAP, IFRS, Industry-specific) |
| ACC-008 | Implement account merging and consolidation | P2 | Merge with history preservation |
| ACC-009 | Support multi-currency accounts | P1 | Currency per account with conversion tracking |
| ACC-010 | Enable account groups for reporting | P1 | Custom group creation and management |

#### 2.3.2 Double-Entry Bookkeeping

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| ACC-011 | Enforce double-entry accounting rules | P0 | Every transaction has balanced debits and credits |
| ACC-012 | Implement journal entry creation and management | P0 | Full audit trail for all entries |
| ACC-013 | Support recurring journal entries | P1 | Schedule-based entry generation |
| ACC-014 | Implement journal entry approval workflow | P1 | Multi-level approval process |
| ACC-015 | Enable journal entry reversal | P0 | Automated reversal with reference tracking |
| ACC-016 | Support adjusting entries | P1 | Clear marking of adjusting entries |
| ACC-017 | Implement posting to ledgers | P0 | Real-time and batch posting options |
| ACC-018 | Maintain trial balance | P0 | Real-time trial balance generation |
| ACC-019 | Support closing entries at period end | P0 | Automated and manual closing |
| ACC-020 | Implement retained earnings calculations | P0 | Accurate earnings tracking |

#### 2.3.3 Account Balance Management

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| ACC-021 | Track running balances per account | P0 | Real-time balance updates |
| ACC-022 | Support historical balance queries | P0 | Point-in-time balance retrieval |
| ACC-023 | Implement period-end balances | P0 | Closing balances per fiscal period |
| ACC-024 | Enable balance verification | P1 | Automated variance detection |
| ACC-025 | Support opening balances setup | P0 | Initial balance entry with verification |
| ACC-026 | Implement foreign currency revaluation | P1 | Currency fluctuation handling |
| ACC-027 | Support intercompany eliminations | P2 | Automated elimination entries |
| ACC-028 | Enable consolidation at account level | P2 | Multi-entity consolidation support |

### 2.4 Technical Specifications

#### 2.4.1 Database Schema

```sql
-- Core Accounts Table
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_number VARCHAR(50) NOT NULL UNIQUE,
    account_name VARCHAR(255) NOT NULL,
    account_type AccountType NOT NULL,
    account_subtype VARCHAR(100),
    parent_account_id UUID REFERENCES accounts(id),
    category_id UUID REFERENCES account_categories(id),
    currency_code VARCHAR(3) DEFAULT 'USD',
    status AccountStatus DEFAULT 'active',
    is_header_account BOOLEAN DEFAULT FALSE,
    balance_type BalanceType DEFAULT 'debit',
    tax_code VARCHAR(50),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Journal Entries Table
CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_number VARCHAR(50) NOT NULL UNIQUE,
    entry_date DATE NOT NULL,
    fiscal_period INTEGER NOT NULL,
    fiscal_year INTEGER NOT NULL,
    entry_type EntryType NOT NULL,
    description TEXT,
    status EntryStatus DEFAULT 'draft',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    posted_at TIMESTAMP WITH TIME ZONE,
    source_reference VARCHAR(255),
    source_type VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    CONSTRAINT valid_fiscal_period CHECK (fiscal_period BETWEEN 1 AND 12)
);

-- Journal Entry Lines Table
CREATE TABLE journal_entry_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id),
    line_number INTEGER NOT NULL,
    debit_amount DECIMAL(18, 4) DEFAULT 0,
    credit_amount DECIMAL(18, 4) DEFAULT 0,
    currency_code VARCHAR(3) DEFAULT 'USD',
    exchange_rate DECIMAL(18, 8) DEFAULT 1,
    base_currency_amount DECIMAL(18, 4),
    description TEXT,
    reference_type VARCHAR(100),
    reference_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT balanced_entry CHECK (
        (debit_amount > 0 AND credit_amount = 0) OR 
        (debit_amount = 0 AND credit_amount > 0) OR 
        (debit_amount = 0 AND credit_amount = 0)
    ),
    CONSTRAINT total_balance CHECK (
        (SELECT COALESCE(SUM(debit_amount), 0) FROM journal_entry_lines 
         WHERE journal_entry_id = journal_entries.id) =
        (SELECT COALESCE(SUM(credit_amount), 0) FROM journal_entry_lines 
         WHERE journal_entry_id = journal_entries.id)
    )
);

-- Account Balances Table (Snapshot for Performance)
CREATE TABLE account_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id),
    fiscal_period INTEGER NOT NULL,
    fiscal_year INTEGER NOT NULL,
    opening_balance DECIMAL(18, 4) DEFAULT 0,
    period_debits DECIMAL(18, 4) DEFAULT 0,
    period_credits DECIMAL(18, 4) DEFAULT 0,
    closing_balance DECIMAL(18, 4) DEFAULT 0,
    currency_code VARCHAR(3) DEFAULT 'USD',
    last_transaction_id UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(account_id, fiscal_period, fiscal_year)
);

-- Account Categories Table
CREATE TABLE account_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name VARCHAR(255) NOT NULL,
    category_code VARCHAR(50) NOT NULL UNIQUE,
    parent_category_id UUID REFERENCES account_categories(id),
    account_type AccountType NOT NULL,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Account Groups Table (for Reporting)
CREATE TABLE account_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name VARCHAR(255) NOT NULL,
    group_code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Account Group Members Table
CREATE TABLE account_group_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES account_groups(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id),
    inclusion_type InclusionType NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(group_id, account_id)
);

-- Enums (as PostgreSQL Types)
CREATE TYPE AccountType AS ENUM (
    'asset', 'liability', 'equity', 'revenue', 'expense'
);

CREATE TYPE AccountStatus AS ENUM (
    'active', 'inactive', 'suspended', 'closed'
);

CREATE TYPE BalanceType AS ENUM (
    'debit', 'credit'
);

CREATE TYPE EntryType AS ENUM (
    'journal', 'adjusting', 'reversal', 'closing', 'recurring'
);

CREATE TYPE EntryStatus AS ENUM (
    'draft', 'pending_approval', 'approved', 'posted', 'voided'
);

CREATE TYPE InclusionType AS ENUM (
    'include', 'exclude', 'subtotal'
);

-- Indexes for Performance
CREATE INDEX idx_accounts_type ON accounts(account_type);
CREATE INDEX idx_accounts_parent ON accounts(parent_account_id);
CREATE INDEX idx_accounts_status ON accounts(status);
CREATE INDEX idx_accounts_number ON accounts(account_number);
CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX idx_journal_entries_status ON journal_entries(status);
CREATE INDEX idx_journal_entries_period ON journal_entries(fiscal_period, fiscal_year);
CREATE INDEX idx_journal_entry_lines_account ON journal_entry_lines(account_id);
CREATE INDEX idx_journal_entry_lines_entry ON journal_entry_lines(journal_entry_id);
CREATE INDEX idx_account_balances_period ON account_balances(fiscal_period, fiscal_year);
CREATE INDEX idx_account_balances_account ON account_balances(account_id);
```

#### 2.4.2 API Interface

```typescript
// src/tools/accounts/interfaces.ts

import { UUID } from 'crypto';
import { Decimal } from 'decimal.js';

export enum AccountType {
    ASSET = 'asset',
    LIABILITY = 'liability',
    EQUITY = 'equity',
    REVENUE = 'revenue',
    EXPENSE = 'expense'
}

export enum AccountStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    SUSPENDED = 'suspended',
    CLOSED = 'closed'
}

export enum EntryType {
    JOURNAL = 'journal',
    ADJUSTING = 'adjusting',
    REVERSAL = 'reversal',
    CLOSING = 'closing',
    RECURRING = 'recurring'
}

export enum EntryStatus {
    DRAFT = 'draft',
    PENDING_APPROVAL = 'pending_approval',
    APPROVED = 'approved',
    POSTED = 'posted',
    VOIDED = 'voided'
}

export interface Account {
    id: UUID;
    accountNumber: string;
    accountName: string;
    accountType: AccountType;
    accountSubtype?: string;
    parentAccountId?: UUID;
    categoryId?: UUID;
    currencyCode: string;
    status: AccountStatus;
    isHeaderAccount: boolean;
    balanceType: 'debit' | 'credit';
    taxCode?: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy: UUID;
    updatedBy?: UUID;
}

export interface JournalEntry {
    id: UUID;
    entryNumber: string;
    entryDate: Date;
    fiscalPeriod: number;
    fiscalYear: number;
    entryType: EntryType;
    description?: string;
    status: EntryStatus;
    approvedBy?: UUID;
    approvedAt?: Date;
    postedAt?: Date;
    sourceReference?: string;
    sourceType?: string;
    lines: JournalEntryLine[];
    createdAt: Date;
    updatedAt: Date;
    createdBy: UUID;
}

export interface JournalEntryLine {
    id: UUID;
    journalEntryId: UUID;
    accountId: UUID;
    lineNumber: number;
    debitAmount: Decimal;
    creditAmount: Decimal;
    currencyCode: string;
    exchangeRate: Decimal;
    baseCurrencyAmount?: Decimal;
    description?: string;
    referenceType?: string;
    referenceId?: UUID;
}

export interface AccountBalance {
    accountId: UUID;
    fiscalPeriod: number;
    fiscalYear: number;
    openingBalance: Decimal;
    periodDebits: Decimal;
    periodCredits: Decimal;
    closingBalance: Decimal;
    currencyCode: string;
}

export interface CreateAccountRequest {
    accountNumber: string;
    accountName: string;
    accountType: AccountType;
    accountSubtype?: string;
    parentAccountId?: UUID;
    categoryId?: UUID;
    currencyCode?: string;
    balanceType?: 'debit' | 'credit';
    taxCode?: string;
    description?: string;
}

export interface CreateJournalEntryRequest {
    entryDate: Date;
    entryType: EntryType;
    description?: string;
    lines: CreateJournalEntryLineRequest[];
    sourceReference?: string;
    sourceType?: string;
}

export interface CreateJournalEntryLineRequest {
    accountId: UUID;
    debitAmount?: Decimal;
    creditAmount?: Decimal;
    currencyCode?: string;
    description?: string;
}

export interface TrialBalance {
    fiscalPeriod: number;
    fiscalYear: number;
    generatedAt: Date;
    accounts: TrialBalanceAccount[];
    totalDebits: Decimal;
    totalCredits: Decimal;
    isBalanced: boolean;
}

export interface TrialBalanceAccount {
    accountNumber: string;
    accountName: string;
    accountType: AccountType;
    debitBalance: Decimal;
    creditBalance: Decimal;
}
```

#### 2.4.3 Service Interface

```typescript
// src/tools/accounts/services/account.service.ts

import { Account, JournalEntry, AccountBalance, TrialBalance, CreateAccountRequest, CreateJournalEntryRequest } from '../interfaces';
import { ServiceResult } from '../../shared/interfaces';
import { UUID } from 'crypto';
import { Decimal } from 'decimal.js';

export interface IAccountService {
    createAccount(data: CreateAccountRequest): ServiceResult<Account>;
    getAccountById(id: UUID): ServiceResult<Account>;
    getAccountByNumber(accountNumber: string): ServiceResult<Account>;
    getAccountsByType(type: AccountType): ServiceResult<Account[]>;
    getAccountHierarchy(): ServiceResult<Account[]>;
    updateAccount(id: UUID, data: Partial<CreateAccountRequest>): ServiceResult<Account>;
    deactivateAccount(id: UUID): ServiceResult<void>;
    mergeAccounts(sourceId: UUID, targetId: UUID): ServiceResult<void>;
}

export interface IJournalEntryService {
    createJournalEntry(data: CreateJournalEntryRequest): ServiceResult<JournalEntry>;
    getJournalEntryById(id: UUID): ServiceResult<JournalEntry>;
    getJournalEntriesByPeriod(fiscalPeriod: number, fiscalYear: number): ServiceResult<JournalEntry[]>;
    getJournalEntriesByStatus(status: EntryStatus): ServiceResult<JournalEntry[]>;
    updateJournalEntry(id: UUID, data: Partial<CreateJournalEntryRequest>): ServiceResult<JournalEntry>;
    submitForApproval(id: UUID): ServiceResult<JournalEntry>;
    approveJournalEntry(id: UUID, approvedBy: UUID): ServiceResult<JournalEntry>;
    postJournalEntry(id: UUID): ServiceResult<JournalEntry>;
    reverseJournalEntry(id: UUID, reversalDate: Date): ServiceResult<JournalEntry>;
    voidJournalEntry(id: UUID): ServiceResult<JournalEntry>;
}

export interface IAccountBalanceService {
    getAccountBalance(accountId: UUID, fiscalPeriod: number, fiscalYear: number): ServiceResult<AccountBalance>;
    getAccountBalanceHistory(accountId: UUID, startDate: Date, endDate: Date): ServiceResult<AccountBalance[]>;
    getAccountBalancesByPeriod(fiscalPeriod: number, fiscalYear: number): ServiceResult<AccountBalance[]>;
    recalculateAccountBalance(accountId: UUID, fiscalPeriod: number, fiscalYear: number): ServiceResult<void>;
}

export interface ITrialBalanceService {
    generateTrialBalance(fiscalPeriod: number, fiscalYear: number): ServiceResult<TrialBalance>;
    generateTrialBalanceByDateRange(startDate: Date, endDate: Date): ServiceResult<TrialBalance>;
    validateTrialBalance(fiscalPeriod: number, fiscalYear: number): ServiceResult<{ isValid: boolean; discrepancies: string[] }>;
}
```

#### 2.4.4 Module Structure

```
src/tools/accounts/
├── interfaces/
│   ├── account.interface.ts
│   ├── journal-entry.interface.ts
│   └── account-balance.interface.ts
├── services/
│   ├── account.service.ts
│   ├── journal-entry.service.ts
│   ├── account-balance.service.ts
│   └── trial-balance.service.ts
├── repositories/
│   ├── account.repository.ts
│   ├── journal-entry.repository.ts
│   └── account-balance.repository.ts
├── controllers/
│   ├── account.controller.ts
│   └── journal-entry.controller.ts
├── migrations/
│   ├── 001_create_accounts_tables.sql
│   └── 002_create_account_balances.sql
├── validators/
│   ├── account.validator.ts
│   └── journal-entry.validator.ts
├── templates/
│   ├── gaap-chart-of-accounts.json
│   ├── ifrs-chart-of-accounts.json
│   └── nonprofit-chart-of-accounts.json
├── tests/
│   ├── unit/
│   │   ├── account.service.test.ts
│   │   ├── journal-entry.service.test.ts
│   │   └── account-balance.service.test.ts
│   └── integration/
│       └── accounts.integration.test.ts
├── index.ts
└── README.md
```

### 2.5 Implementation Plan

#### Phase 1: Core Foundation (Week 1)

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Create database migrations | `migrations/001_create_accounts_tables.sql` |
| 2 | Implement Account entity and repository | `repositories/account.repository.ts` |
| 3 | Implement Account service with CRUD | `services/account.service.ts` |
| 4 | Add account validation rules | `validators/account.validator.ts` |
| 5 | Unit tests for Account module | `tests/unit/account.service.test.ts` |

#### Phase 2: Journal Entries (Week 2)

| Day | Task | Deliverable |
|-----|------|-------------|
| 6 | Create journal entry migrations | `migrations/002_create_journal_entries.sql` |
| 7 | Implement JournalEntry entity and repository | `repositories/journal-entry.repository.ts` |
| 8 | Implement double-entry validation logic | `services/journal-entry.service.ts` |
| 9 | Implement posting and approval workflow | `services/journal-entry.service.ts` |
| 10 | Unit tests for JournalEntry | `tests/unit/journal-entry.service.test.ts` |

#### Phase 3: Balance Management (Week 3)

| Day | Task | Deliverable |
|-----|------|-------------|
| 11 | Create balance tracking migrations | `migrations/003_create_balances.sql` |
| 12 | Implement balance calculation service | `services/account-balance.service.ts` |
| 13 | Implement TrialBalance generation | `services/trial-balance.service.ts` |
| 14 | Add account templates | `templates/*.json` |
| 15 | Integration tests | `tests/integration/accounts.integration.test.ts` |

### 2.6 Testing Strategy

#### 2.6.1 Unit Tests

```typescript
// tests/unit/account.service.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AccountService } from '../../services/account.service';
import { AccountRepository } from '../../repositories/account.repository';
import { AccountType, AccountStatus, CreateAccountRequest } from '../../interfaces';
import { ValidationError } from '../../shared/errors';

describe('AccountService', () => {
    let accountService: AccountService;
    let mockRepository: jest.Mocked<AccountRepository>;

    beforeEach(() => {
        mockRepository = {
            create: vi.fn(),
            findById: vi.fn(),
            findByNumber: vi.fn(),
            findByType: vi.fn(),
            update: vi.fn(),
            deactivate: vi.fn(),
        } as any;
        accountService = new AccountService(mockRepository);
    });

    describe('createAccount', () => {
        it('should create a valid asset account', async () => {
            const request: CreateAccountRequest = {
                accountNumber: '1000',
                accountName: 'Cash',
                accountType: AccountType.ASSET,
                balanceType: 'debit',
            };

            const mockAccount = {
                id: '123',
                ...request,
                status: AccountStatus.ACTIVE,
                createdAt: new Date(),
                updatedAt: new Date(),
                createdBy: 'user-1',
            };

            mockRepository.create.mockResolvedValue(mockAccount);

            const result = await accountService.createAccount(request);

            expect(result.success).toBe(true);
            expect(result.data.accountNumber).toBe('1000');
            expect(mockRepository.create).toHaveBeenCalledWith(request);
        });

        it('should reject account with invalid number format', async () => {
            const request: CreateAccountRequest = {
                accountNumber: 'invalid!@#',
                accountName: 'Test Account',
                accountType: AccountType.ASSET,
            };

            await expect(accountService.createAccount(request))
                .rejects.toThrow(ValidationError);
        });

        it('should reject duplicate account number', async () => {
            const request: CreateAccountRequest = {
                accountNumber: '1000',
                accountName: 'Duplicate Account',
                accountType: AccountType.ASSET,
            };

            mockRepository.create.mockRejectedValue(new Error('Duplicate key'));

            await expect(accountService.createAccount(request))
                .rejects.toThrow();
        });

        it('should validate account type specific rules', async () => {
            // Revenue accounts must have credit balance
            const revenueRequest: CreateAccountRequest = {
                accountNumber: '4000',
                accountName: 'Sales Revenue',
                accountType: AccountType.REVENUE,
                balanceType: 'debit', // Invalid - revenue should be credit
            };

            await expect(accountService.createAccount(revenueRequest))
                .rejects.toThrow(ValidationError);
        });
    });

    describe('accountHierarchy', () => {
        it('should return nested hierarchy for all accounts', async () => {
            const mockAccounts = [
                { id: '1', accountNumber: '1000', accountName: 'Assets', parentAccountId: null },
                { id: '2', accountNumber: '1100', accountName: 'Current Assets', parentAccountId: '1' },
                { id: '3', accountNumber: '1110', accountName: 'Cash', parentAccountId: '2' },
            ];

            mockRepository.findAll.mockResolvedValue(mockAccounts);

            const result = await accountService.getAccountHierarchy();

            expect(result.success).toBe(true);
            expect(result.data).toHaveLength(1); // Only root account
            expect(result.data[0].children).toHaveLength(1);
            expect(result.data[0].children[0].children).toHaveLength(1);
        });
    });
});
```

#### 2.6.2 Integration Tests

```typescript
// tests/integration/accounts.integration.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Database } from '../../shared/database';
import { AccountService } from '../../services/account.service';
import { JournalEntryService } from '../../services/journal-entry.service';
import { AccountType, CreateAccountRequest, CreateJournalEntryRequest } from '../../interfaces';

describe('Accounts Integration Tests', () => {
    let db: Database;
    let accountService: AccountService;
    let journalEntryService: JournalEntryService;

    beforeAll(async () => {
        db = await Database.connect('test');
        accountService = new AccountService(db.accountRepository);
        journalEntryService = new JournalEntryService(
            db.journalEntryRepository,
            db.accountRepository
        );
    });

    afterAll(async () => {
        await db.cleanup();
    });

    describe('Double-Entry Bookkeeping', () => {
        it('should enforce balanced journal entries', async () => {
            // Create accounts
            const cashAccount = await accountService.createAccount({
                accountNumber: '1000',
                accountName: 'Cash',
                accountType: AccountType.ASSET,
                balanceType: 'debit',
            });

            const revenueAccount = await accountService.createAccount({
                accountNumber: '4000',
                accountName: 'Service Revenue',
                accountType: AccountType.REVENUE,
                balanceType: 'credit',
            });

            // Create balanced journal entry
            const entryRequest: CreateJournalEntryRequest = {
                entryDate: new Date('2026-01-15'),
                entryType: 'journal' as any,
                description: 'Service payment received',
                lines: [
                    {
                        accountId: cashAccount.data.id,
                        debitAmount: 1000,
                    },
                    {
                        accountId: revenueAccount.data.id,
                        creditAmount: 1000,
                    },
                ],
            };

            const entry = await journalEntryService.createJournalEntry(entryRequest);

            expect(entry.success).toBe(true);
            expect(entry.data.lines).toHaveLength(2);

            // Verify debits equal credits
            const totalDebits = entry.data.lines.reduce((sum, line) => sum + line.debitAmount, 0);
            const totalCredits = entry.data.lines.reduce((sum, line) => sum + line.creditAmount, 0);

            expect(totalDebits.toNumber()).toBe(totalCredits.toNumber());
        });

        it('should reject unbalanced journal entries', async () => {
            const cashAccount = await accountService.createAccount({
                accountNumber: '1001',
                accountName: 'Test Cash',
                accountType: AccountType.ASSET,
            });

            const revenueAccount = await accountService.createAccount({
                accountNumber: '4001',
                accountName: 'Test Revenue',
                accountType: AccountType.REVENUE,
            });

            const unbalancedEntry: CreateJournalEntryRequest = {
                entryDate: new Date(),
                entryType: 'journal' as any,
                lines: [
                    {
                        accountId: cashAccount.data.id,
                        debitAmount: 1000,
                    },
                    {
                        accountId: revenueAccount.data.id,
                        creditAmount: 500, // Unbalanced
                    },
                ],
            };

            const result = await journalEntryService.createJournalEntry(unbalancedEntry);

            expect(result.success).toBe(false);
            expect(result.error).toContain('balanced');
        });
    });

    describe('Account Balance Tracking', () => {
        it('should update account balances after posting', async () => {
            // Setup accounts
            const account = await accountService.createAccount({
                accountNumber: '1002',
                accountName: 'Balance Test Account',
                accountType: AccountType.ASSET,
            });

            // Create and post journal entry
            const entry = await journalEntryService.createJournalEntry({
                entryDate: new Date(),
                entryType: 'journal' as any,
                lines: [
                    {
                        accountId: account.data.id,
                        debitAmount: 500,
                    },
                    {
                        accountId: (await accountService.createAccount({
                            accountNumber: '4002',
                            accountName: 'Revenue',
                            accountType: AccountType.REVENUE,
                        })).data.id,
                        creditAmount: 500,
                    },
                ],
            });

            await journalEntryService.postJournalEntry(entry.data.id);

            // Verify balance updated
            const balance = await accountService.getAccountBalance(
                account.data.id,
                1,
                2026
            );

            expect(balance.data.closingBalance.toNumber()).toBe(500);
        });
    });
});
```

### 2.7 Security Requirements

| Security Control | Implementation | Priority |
|-----------------|----------------|----------|
| Input Validation | All account data validated against schema | P0 |
| Authorization | Role-based access to account operations | P0 |
| Audit Logging | All account changes logged with user and timestamp | P0 |
| SQL Injection Prevention | Parameterized queries only | P0 |
| Duplicate Prevention | Unique constraints on account numbers | P0 |
| Balance Integrity | Transactional consistency for balance updates | P0 |

### 2.8 Performance Requirements

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Account CRUD Latency | < 50ms | API response time |
| Journal Entry Creation | < 100ms | End-to-end transaction |
| Trial Balance Generation | < 500ms | For 10,000 accounts |
| Concurrent Transactions | 1000 TPS | Load testing |
| Balance Queries | < 20ms | Indexed queries |

### 2.9 Acceptance Criteria

- [ ] All CRUD operations for accounts functional
- [ ] Double-entry bookkeeping enforced
- [ ] Journal entry approval workflow implemented
- [ ] Trial balance generation working
- [ ] Account templates (GAAP, IFRS) available
- [ ] 90%+ unit test coverage
- [ ] Integration tests passing
- [ ] Performance targets met
- [ ] Security controls implemented
- [ ] Documentation complete

## 3. Banking Module Specification

### 3.1 Module Overview

**Directory:** `src/tools/banking/`
**Priority:** P0-Critical
**Estimated Effort:** 2 weeks
**Dependencies:** `src/tools/accounts/`, `src/tools/shared/`, `src/integrations/plaid/`

### 3.2 Purpose and Scope

The Banking module manages all bank account connections, transaction imports, bank feed reconciliation, and cash position tracking. It integrates with Plaid/Yodlee for automatic bank feed downloads and supports manual transaction import from CSV, OFX, QBO, and other formats.

### 3.3 Functional Requirements

#### 3.3.1 Bank Account Management

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| BANK-001 | Connect bank accounts via Plaid | P0 | OAuth flow with Plaid Link |
| BANK-002 | Connect bank accounts via Yodlee | P1 | OAuth flow with Yodlee FastLink |
| BANK-003 | Store bank account credentials securely | P0 | Encrypted storage with access control |
| BANK-004 | Sync account balances from bank | P0 | Daily automatic sync |
| BANK-005 | Manage multiple bank accounts | P0 | Unlimited accounts per organization |
| BANK-006 | Categorize bank accounts | P1 | Checking, savings, credit card, etc. |
| BANK-007 | Track account statements | P0 | Statement history with download links |

#### 3.3.2 Transaction Import

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| BANK-008 | Import CSV bank statements | P0 | Configurable column mapping |
| BANK-009 | Import OFX/OFX2 files | P0 | Standard OFX parsing |
| BANK-010 | Import QBO/QFX files | P1 | QuickBooks format support |
| BANK-011 | Import bank feeds via API | P0 | Plaid transaction sync |
| BANK-012 | Parse transaction descriptions | P0 | Merchant name extraction |
| BANK-013 | Auto-categorize transactions | P1 | ML-based categorization |
| BANK-014 | Handle duplicate detection | P0 | Fuzzy matching for duplicates |
| BANK-015 | Support bulk import | P0 | Batch processing with progress |

#### 3.3.3 Reconciliation

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| BANK-016 | Match imported transactions to ledger | P0 | Automated matching algorithm |
| BANK-017 | Manual reconciliation interface | P1 | UI for manual matching |
| BANK-018 | Reconciliation reports | P0 | Daily/monthly reconciliation reports |
| BANK-019 | Unreconciled transaction tracking | P0 | Aged unreconciled items |
| BANK-020 | Reconciliation variance analysis | P1 | Automatic variance detection |

#### 3.3.4 Cash Position

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| BANK-021 | Real-time cash position | P0 | Aggregate all accounts |
| BANK-022 | Cash flow forecasting | P0 | 30/60/90 day projections |
| BANK-023 | Bank fee tracking | P1 | Fee categorization |
| BANK-024 | Interest calculation | P1 | Interest income/expense tracking |
| BANK-025 | Bank account comparison | P2 | Multi-account analysis |

### 3.4 Technical Specifications

#### 3.4.1 Database Schema

```sql
-- Bank Accounts Table
CREATE TABLE bank_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    bank_name VARCHAR(255) NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    account_type BankAccountType NOT NULL,
    account_number_last_four VARCHAR(4),
    routing_number VARCHAR(9),
    current_balance DECIMAL(18, 4) DEFAULT 0,
    available_balance DECIMAL(18, 4),
    currency_code VARCHAR(3) DEFAULT 'USD',
    status BankAccountStatus DEFAULT 'active',
    plaid_item_id VARCHAR(255),
    plaid_access_token_encrypted TEXT,
    yodlee_account_id VARCHAR(255),
    last_synced_at TIMESTAMP WITH TIME ZONE,
    last_statement_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bank Transactions Table
CREATE TABLE bank_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_account_id UUID NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
    external_transaction_id VARCHAR(255) NOT NULL,
    transaction_date DATE NOT NULL,
    post_date DATE,
    description VARCHAR(500),
    original_description TEXT,
    merchant_name VARCHAR(255),
    amount DECIMAL(18, 4) NOT NULL,
    transaction_type TransactionType NOT NULL,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    is_pending BOOLEAN DEFAULT FALSE,
    is_recurring BOOLEAN DEFAULT FALSE,
    confidence_score DECIMAL(3, 2),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(bank_account_id, external_transaction_id)
);

-- Reconciliation Table
CREATE TABLE reconciliations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_account_id UUID NOT NULL REFERENCES bank_accounts(id),
    statement_date DATE NOT NULL,
    ending_balance DECIMAL(18, 4) NOT NULL,
    reconciled_by UUID REFERENCES users(id),
    reconciled_at TIMESTAMP WITH TIME ZONE,
    status ReconciliationStatus DEFAULT 'in_progress',
    total_transactions INTEGER DEFAULT 0,
    matched_transactions INTEGER DEFAULT 0,
    unmatched_transactions INTEGER DEFAULT 0,
    variance_amount DECIMAL(18, 4) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reconciliation Items Table
CREATE TABLE reconciliation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reconciliation_id UUID NOT NULL REFERENCES reconciliations(id) ON DELETE CASCADE,
    bank_transaction_id UUID REFERENCES bank_transactions(id),
    journal_entry_id UUID REFERENCES journal_entries(id),
    match_type MatchType NOT NULL,
    match_score DECIMAL(3, 2),
    is_manually_matched BOOLEAN DEFAULT FALSE,
    matched_by UUID REFERENCES users(id),
    matched_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bank Statement Imports Table
CREATE TABLE bank_statement_imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_account_id UUID NOT NULL REFERENCES bank_accounts(id),
    import_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    import_format ImportFormat NOT NULL,
    file_name VARCHAR(255),
    total_transactions INTEGER DEFAULT 0,
    imported_transactions INTEGER DEFAULT 0,
    failed_transactions INTEGER DEFAULT 0,
    import_status ImportStatus DEFAULT 'pending',
    import_errors TEXT[],
    imported_by UUID REFERENCES users(id)
);

-- Enums
CREATE TYPE BankAccountType AS ENUM (
    'checking', 'savings', 'money_market', 'credit_card', 'line_of_credit', 'loan'
);

CREATE TYPE BankAccountStatus AS ENUM (
    'active', 'inactive', 'error', 'disconnected'
);

CREATE TYPE TransactionType AS ENUM (
    'debit', 'credit', 'transfer', 'fee', 'interest', 'adjustment'
);

CREATE TYPE ReconciliationStatus AS ENUM (
    'in_progress', 'completed', 'discrepancy', 'cancelled'
);

CREATE TYPE MatchType AS ENUM (
    'exact', 'fuzzy', 'manual', 'unmatched'
);

CREATE TYPE ImportFormat AS ENUM (
    'csv', 'ofx', 'qbo', 'qfx', 'plaid', 'yodlee'
);

CREATE TYPE ImportStatus AS ENUM (
    'pending', 'processing', 'completed', 'failed', 'partial'
);

-- Indexes
CREATE INDEX idx_bank_transactions_account ON bank_transactions(bank_account_id);
CREATE INDEX idx_bank_transactions_date ON bank_transactions(transaction_date);
CREATE INDEX idx_bank_transactions_amount ON bank_transactions(amount);
CREATE INDEX idx_bank_transactions_description ON bank_transactions USING gin(to_tsvector('english', description));
CREATE INDEX idx_reconciliations_account ON reconciliations(bank_account_id);
CREATE INDEX idx_reconciliations_date ON reconciliations(statement_date);
```

#### 3.4.2 Service Interface

```typescript
// src/tools/banking/interfaces.ts

export interface IBankAccountService {
    connectViaPlaid(publicToken: string, institutionId: string): Promise<BankAccountConnectionResult>;
    connectViaYodlee(accessToken: string, accountId: string): Promise<BankAccountConnectionResult>;
    disconnectBankAccount(accountId: string): Promise<void>;
    syncAccountBalances(accountId: string): Promise<void>;
    syncAllAccounts(organizationId: string): Promise<SyncResult[]>;
    getBankAccount(accountId: string): Promise<BankAccount>;
    getBankAccounts(organizationId: string): Promise<BankAccount[]>;
    updateBankAccount(accountId: string, updates: Partial<BankAccount>): Promise<BankAccount>;
}

export interface ITransactionImportService {
    importCSV(file: Buffer, accountId: string, columnMapping: ColumnMapping): Promise<ImportResult>;
    importOFX(file: Buffer, accountId: string): Promise<ImportResult>;
    importQBO(file: Buffer, accountId: string): Promise<ImportResult>;
    syncPlaidTransactions(accountId: string, startDate: Date, endDate: Date): Promise<ImportResult>;
    syncYodleeTransactions(accountId: string, startDate: Date, endDate: Date): Promise<ImportResult>;
    detectDuplicates(accountId: string, startDate: Date, endDate: Date): Promise<DuplicateTransaction[]>;
    mergeDuplicates(transactionIds: string[]): Promise<void>;
}

export interface IReconciliationService {
    startReconciliation(accountId: string, statementDate: Date, endingBalance: Decimal): Promise<Reconciliation>;
    matchTransactions(reconciliationId: string): Promise<void>;
    manualMatch(reconciliationId: string, transactionId: string, journalEntryId: string): Promise<void>;
    unmatchTransaction(itemId: string): Promise<void>;
    completeReconciliation(reconciliationId: string): Promise<void>;
    generateReconciliationReport(reconciliationId: string): Promise<ReconciliationReport>;
    getUnreconciledItems(accountId: string): Promise<UnreconciledItem[]>;
}

export interface ICashPositionService {
    getCashPosition(organizationId: string): Promise<CashPosition>;
    getCashFlowForecast(organizationId: string, days: number): Promise<CashFlowForecast>;
    getHistoricalCashPosition(organizationId: string, startDate: Date, endDate: Date): Promise<CashPositionHistory[]>;
}
```

### 3.5 Implementation Plan

#### Week 1: Core Banking

| Day | Task | Deliverable |
|-----|------|-------------|
| 1 | Create database migrations | `migrations/banking/*.sql` |
| 2 | Implement Plaid integration | `integrations/plaid/client.ts` |
| 3 | Implement bank account CRUD | `services/bank-account.service.ts` |
| 4 | Implement transaction import (CSV/OFX) | `services/transaction-import.service.ts` |
| 5 | Unit tests for core banking | `tests/unit/banking/*.test.ts` |

#### Week 2: Reconciliation & Cash Position

| Day | Task | Deliverable |
|-----|------|-------------|
| 6 | Implement reconciliation service | `services/reconciliation.service.ts` |
| 7 | Implement cash position tracking | `services/cash-position.service.ts` |
| 8 | Implement Yodlee integration | `integrations/yodlee/client.ts` |
| 9 | Auto-categorization logic | `services/transaction-categorization.service.ts` |
| 10 | Integration tests | `tests/integration/banking.integration.test.ts` |

### 3.6 Acceptance Criteria

- [ ] Plaid integration working
- [ ] CSV/OFX import functional
- [ ] Transaction reconciliation complete
- [ ] Cash position tracking real-time
- [ ] 85%+ test coverage
- [ ] Integration tests passing

## 4. Budgeting Module Specification

### 4.1 Module Overview

**Directory:** `src/tools/budgeting/`
**Priority:** P1-High
**Estimated Effort:** 2 weeks
**Dependencies:** `src/tools/accounts/`, `src/tools/reporting/`

### 4.2 Purpose and Scope

The Budgeting module provides comprehensive budget creation, tracking, and variance analysis capabilities. It supports annual, quarterly, and departmental budgets with rolling forecast capabilities.

### 4.3 Functional Requirements

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| BUD-001 | Create organizational budgets | P0 | Multi-level budget structure |
| BUD-002 | Create departmental budgets | P0 | Department-specific budgets |
| BUD-003 | Support zero-based budgeting | P1 | ZBB methodology support |
| BUD-004 | Support incremental budgeting | P0 | Standard incremental approach |
| BUD-005 | Rolling forecast capabilities | P1 | Continuous forecast updates |
| BUD-006 | Budget versioning | P0 | Version history and comparison |
| BUD-007 | Variance analysis | P0 | Actual vs budget comparison |
| BUD-008 | Budget approval workflow | P1 | Multi-level approval |
| BUD-009 | Budget alerts and notifications | P1 | Threshold-based alerts |
| BUD-010 | Budget templates | P1 | Pre-built budget templates |

### 4.4 Technical Specifications

```sql
-- Budgets Table
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    budget_name VARCHAR(255) NOT NULL,
    budget_type BudgetType NOT NULL,
    fiscal_year INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status BudgetStatus DEFAULT 'draft',
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    total_budget DECIMAL(18, 4),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Budget Lines Table
CREATE TABLE budget_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id),
    department_id UUID REFERENCES departments(id),
    cost_center_id UUID REFERENCES cost_centers(id),
    project_id UUID REFERENCES projects(id),
    period_type PeriodType NOT NULL,
    january_amount DECIMAL(18, 4) DEFAULT 0,
    february_amount DECIMAL(18, 4) DEFAULT 0,
    -- ... through december
    december_amount DECIMAL(18, 4) DEFAULT 0,
    quarterly_q1_total GENERATED ALWAYS AS (january_amount + february_amount + march_amount) STORED,
    quarterly_q2_total GENERATED ALWAYS AS (april_amount + may_amount + june_amount) STORED,
    quarterly_q3_total GENERATED ALWAYS AS (july_amount + august_amount + september_amount) STORED,
    quarterly_q4_total GENERATED ALWAYS AS (october_amount + november_amount + december_amount) STORED,
    annual_total GENERATED ALWAYS AS (
        january_amount + february_amount + march_amount + april_amount + 
        may_amount + june_amount + july_amount + august_amount + 
        september_amount + october_amount + november_amount + december_amount
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(budget_id, account_id, department_id, cost_center_id, project_id)
);

-- Budget Versions Table
CREATE TABLE budget_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id),
    version_number INTEGER NOT NULL,
    version_name VARCHAR(100),
    total_amount DECIMAL(18, 4),
    changes_summary TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(budget_id, version_number)
);

-- Budget Actuals Table
CREATE TABLE budget_actuals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_line_id UUID NOT NULL REFERENCES budget_lines(id),
    journal_entry_id UUID REFERENCES journal_entries(id),
    account_id UUID NOT NULL REFERENCES accounts(id),
    transaction_date DATE NOT NULL,
    amount DECIMAL(18, 4) NOT NULL,
    fiscal_period INTEGER NOT NULL,
    fiscal_year INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Variance Analysis Table
CREATE TABLE budget_variance_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id),
    account_id UUID REFERENCES accounts(id),
    department_id UUID REFERENCES departments(id),
    fiscal_period INTEGER NOT NULL,
    fiscal_year INTEGER NOT NULL,
    budgeted_amount DECIMAL(18, 4) DEFAULT 0,
    actual_amount DECIMAL(18, 4) DEFAULT 0,
    variance_amount DECIMAL(18, 4),
    variance_percentage DECIMAL(5, 2),
    variance_type VarianceType,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enums
CREATE TYPE BudgetType AS ENUM (
    'annual', 'quarterly', 'monthly', 'project', 'department', 'cost_center'
);

CREATE TYPE BudgetStatus AS ENUM (
    'draft', 'in_review', 'approved', 'active', 'closed', 'archived'
);

CREATE TYPE PeriodType AS ENUM (
    'monthly', 'quarterly', 'annually'
);

CREATE TYPE VarianceType AS ENUM (
    'favorable', 'unfavorable', 'on_target'
);
```

### 4.5 Implementation Plan

| Day | Task | Deliverable |
|-----|------|-------------|
| 1-2 | Create database migrations | `migrations/budgeting/*.sql` |
| 3-4 | Implement budget CRUD service | `services/budget.service.ts` |
| 5 | Implement variance analysis | `services/variance-analysis.service.ts` |
| 6-7 | Implement budget reporting | `services/budget-reporting.service.ts` |
| 8-9 | Add budget templates | `templates/budgets/*.json` |
| 10 | Tests and documentation | Complete |

### 4.6 Acceptance Criteria

- [ ] Budget creation and versioning functional
- [ ] Variance analysis working
- [ ] Departmental budgets supported
- [ ] Rolling forecast capabilities
- [ ] 85%+ test coverage

## 5. Expenses Module Specification

### 5.1 Module Overview

**Directory:** `src/tools/expenses/`
**Priority:** P0-Critical
**Estimated Effort:** 2 weeks
**Dependencies:** `src/tools/accounts/`, `src/tools/banking/`

### 5.2 Purpose and Scope

The Expenses module manages employee expenses, expense receipts, expense policies, reimbursement workflows, and receipt OCR.

### 5.3 Functional Requirements

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| EXP-001 | Expense report creation | P0 | Web-based expense entry |
| EXP-002 | Receipt OCR scanning | P0 | Extract date, amount, merchant |
| EXP-003 | Expense policy enforcement | P0 | Validate against policy rules |
| EXP-004 | Expense approval workflow | P0 | Multi-level approval |
| EXP-005 | Mileage tracking | P1 | GPS-based or manual entry |
| EXP-006 | Per diem management | P1 | Daily allowance tracking |
| EXP-007 | Corporate card integration | P0 | Import card transactions |
| EXP-008 | Expense categorization | P0 | Tax category mapping |
| EXP-009 | Foreign currency conversion | P0 | Real-time exchange rates |
| EXP-010 | Reimbursement processing | P0 | Payroll or direct deposit |

### 5.4 Technical Specifications

```sql
-- Expense Reports Table
CREATE TABLE expense_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    report_name VARCHAR(255) NOT NULL,
    report_date DATE NOT NULL,
    status ExpenseReportStatus DEFAULT 'draft',
    total_amount DECIMAL(18, 4) DEFAULT 0,
    currency_code VARCHAR(3) DEFAULT 'USD',
    reimbursement_method ReimbursementMethod,
    submitted_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    reimbursed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expense Items Table
CREATE TABLE expense_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_report_id UUID NOT NULL REFERENCES expense_reports(id) ON DELETE CASCADE,
    expense_date DATE NOT NULL,
    merchant_name VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES expense_categories(id),
    amount DECIMAL(18, 4) NOT NULL,
    currency_code VARCHAR(3) DEFAULT 'USD',
    exchange_rate DECIMAL(18, 8) DEFAULT 1,
    base_currency_amount DECIMAL(18, 4),
    tax_amount DECIMAL(18, 4),
    tax_code VARCHAR(50),
    description TEXT,
    receipt_url TEXT,
    receipt_image_data BYTEA,
    ocr_confidence DECIMAL(3, 2),
    ocr_extracted_data JSONB,
    payment_method PaymentMethod,
    is_personally_incurred BOOLEAN DEFAULT FALSE,
    is_reimbursable BOOLEAN DEFAULT TRUE,
    policy_status PolicyStatus,
    policy_violation_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expense Categories Table
CREATE TABLE expense_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name VARCHAR(100) NOT NULL,
    category_code VARCHAR(50) NOT NULL UNIQUE,
    parent_category_id UUID REFERENCES expense_categories(id),
    tax_deductible BOOLEAN DEFAULT TRUE,
    gl_account_id UUID REFERENCES accounts(id),
    default_policy_rules JSONB,
    display_order INTEGER DEFAULT 0
);

-- Expense Policies Table
CREATE TABLE expense_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    policy_name VARCHAR(255) NOT NULL,
    policy_type PolicyType NOT NULL,
    rules JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    effective_date DATE NOT NULL,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Mileage Records Table
CREATE TABLE mileage_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    trip_date DATE NOT NULL,
    start_location VARCHAR(255),
    end_location VARCHAR(255),
    distance_miles DECIMAL(8, 2) NOT NULL,
    distance_km DECIMAL(8, 2),
    trip_purpose VARCHAR(255),
    vehicle_type VehicleType DEFAULT 'personal',
    mileage_rate DECIMAL(5, 4),
    reimbursement_amount DECIMAL(18, 4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enums
CREATE TYPE ExpenseReportStatus AS ENUM (
    'draft', 'pending_approval', 'approved', 'rejected', 'reimbursed', 'closed'
);

CREATE TYPE ReimbursementMethod AS ENUM (
    'payroll', 'direct_deposit', 'check', 'expense_card'
);

CREATE TYPE PaymentMethod AS ENUM (
    'personal_card', 'corporate_card', 'cash', 'bank_transfer', 'other'
);

CREATE TYPE PolicyStatus AS ENUM (
    'compliant', 'warning', 'violation', 'pending_review'
);

CREATE TYPE PolicyType AS ENUM (
    'category_limits', 'daily_limits', 'merchant_restrictions', 'advance_approval'
);

CREATE TYPE VehicleType AS ENUM (
    'personal', 'company', 'rental', 'public_transit'
);
```

### 5.5 Implementation Plan

| Day | Task | Deliverable |
|-----|------|-------------|
| 1-2 | Create database migrations | `migrations/expenses/*.sql` |
| 3-4 | Implement expense report service | `services/expense-report.service.ts` |
| 5-6 | Implement receipt OCR service | `services/receipt-ocr.service.ts` |
| 7 | Implement policy enforcement | `services/expense-policy.service.ts` |
| 8-9 | Implement reimbursement workflow | `services/reimbursement.service.ts` |
| 10 | Tests and documentation | Complete |

### 5.6 Acceptance Criteria

- [ ] Expense report workflow complete
- [ ] Receipt OCR working (95%+ accuracy target)
- [ ] Policy enforcement functional
- [ ] Corporate card integration
- [ ] 85%+ test coverage

## 6. Invoicing Module Specification

### 6.1 Module Overview

**Directory:** `src/tools/invoicing/`
**Priority:** P0-Critical
**Estimated Effort:** 2 weeks
**Dependencies:** `src/tools/accounts/`, `src/tools/shared/`

### 6.2 Purpose and Scope

The Invoicing module manages customer invoices, invoice generation, payment tracking, and accounts receivable.

### 6.3 Functional Requirements

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| INV-001 | Create and send invoices | P0 | Professional invoice generation |
| INV-002 | Invoice numbering | P0 | Configurable numbering schemes |
| INV-003 | Recurring invoices | P0 | Schedule-based generation |
| INV-004 | Invoice templates | P0 | Customizable templates |
| INV-005 | Payment tracking | P0 | Payment application |
| INV-006 | Partial payments | P0 | Split payment support |
| INV-007 | Payment reminders | P1 | Automated dunning |
| INV-008 | Credit memos | P0 | Refund processing |
| INV-009 | Invoice approval | P1 | Approval workflow |
| INV-010 | Multi-currency invoicing | P0 | Currency per invoice |

### 6.4 Technical Specifications

```sql
-- Invoices Table
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customers(id),
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status InvoiceStatus DEFAULT 'draft',
    subtotal DECIMAL(18, 4) DEFAULT 0,
    tax_amount DECIMAL(18, 4) DEFAULT 0,
    discount_amount DECIMAL(18, 4) DEFAULT 0,
    shipping_amount DECIMAL(18, 4) DEFAULT 0,
    total_amount DECIMAL(18, 4) DEFAULT 0,
    amount_paid DECIMAL(18, 4) DEFAULT 0,
    amount_due DECIMAL(18, 4),
    currency_code VARCHAR(3) DEFAULT 'USD',
    exchange_rate DECIMAL(18, 8) DEFAULT 1,
    payment_terms PaymentTerms,
    sales_rep_id UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    terms_and_conditions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoice Lines Table
CREATE TABLE invoice_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    product_id UUID REFERENCES products(id),
    service_id UUID REFERENCES services(id),
    description VARCHAR(500) NOT NULL,
    quantity DECIMAL(12, 4) NOT NULL,
    unit_price DECIMAL(18, 4) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    discount_amount DECIMAL(18, 4) DEFAULT 0,
    tax_rate DECIMAL(5, 4) DEFAULT 0,
    tax_amount DECIMAL(18, 4) DEFAULT 0,
    line_total DECIMAL(18, 4) NOT NULL,
    gl_account_id UUID REFERENCES accounts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customers(id),
    payment_date DATE NOT NULL,
    payment_amount DECIMAL(18, 4) NOT NULL,
    currency_code VARCHAR(3) DEFAULT 'USD',
    payment_method PaymentMethodType NOT NULL,
    reference_number VARCHAR(100),
    bank_account_id UUID REFERENCES bank_accounts(id,
    status PaymentStatus DEFAULT 'pending',
    processed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payment Applications Table
CREATE TABLE payment_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES invoices(id),
    amount_applied DECIMAL(18, 4) NOT NULL,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Credit Memos Table
CREATE TABLE credit_memos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    credit_memo_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customers(id),
    invoice_id UUID REFERENCES invoices(id),
    credit_date DATE NOT NULL,
    status CreditMemoStatus DEFAULT 'draft',
    total_amount DECIMAL(18, 4) DEFAULT 0,
    reason VARCHAR(255),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recurring Invoices Table
CREATE TABLE recurring_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id),
    template_invoice_id UUID REFERENCES invoices(id),
    frequency RecurringFrequency NOT NULL,
    day_of_month INTEGER,
    day_of_week INTEGER,
    start_date DATE NOT NULL,
    end_date DATE,
    next_generation_date DATE,
    last_generated_invoice_id UUID REFERENCES invoices(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enums
CREATE TYPE InvoiceStatus AS ENUM (
    'draft', 'pending_approval', 'approved', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded'
);

CREATE TYPE PaymentTerms AS ENUM (
    'due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60', 'net_90', 'custom'
);

CREATE TYPE PaymentMethodType AS ENUM (
    'check', 'bank_transfer', 'credit_card', 'debit_card', 'cash', 'wire', 'ach', 'other'
);

CREATE TYPE PaymentStatus AS ENUM (
    'pending', 'processing', 'completed', 'failed', 'reversed', 'refunded'
);

CREATE TYPE CreditMemoStatus AS ENUM (
    'draft', 'approved', 'applied', 'voided'
);

CREATE TYPE RecurringFrequency AS ENUM (
    'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'annually'
);
```

### 6.5 Implementation Plan

| Day | Task | Deliverable |
|-----|------|-------------|
| 1-2 | Create database migrations | `migrations/invoicing/*.sql` |
| 3-4 | Implement invoice service | `services/invoice.service.ts` |
| 5 | Implement payment service | `services/payment.service.ts` |
| 6 | Implement recurring invoices | `services/recurring-invoice.service.ts` |
| 7-8 | Implement credit memos | `services/credit-memo.service.ts` |
| 9-10 | Templates and tests | Complete |

### 6.6 Acceptance Criteria

- [ ] Invoice generation complete
- [ ] Payment tracking functional
- [ ] Recurring invoices working
- [ ] Credit memo processing
- [ ] 85%+ test coverage

## 7. Payroll Module Specification

### 7.1 Module Overview

**Directory:** `src/tools/payroll/`
**Priority:** P1-High
**Estimated Effort:** 2 weeks
**Dependencies:** `src/tools/accounts/`, `src/tools/expenses/`

### 7.2 Purpose and Scope

The Payroll module manages employee compensation, payroll processing, tax calculations, and benefits administration.

### 7.3 Functional Requirements

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| PAY-001 | Employee payroll setup | P0 | Salary and compensation management |
| PAY-002 | Payroll runs | P0 | Process pay periods |
| PAY-003 | Tax calculations | P0 | Federal, state, local taxes |
| PAY-004 | Deduction management | P0 | Benefits deductions |
| PAY-005 | Direct deposit | P0 | Bank account integration |
| PAY-006 | Pay stubs | P0 | Generate and deliver |
| PAY-007 | Payroll reports | P0 | Tax reports, summaries |
| PAY-008 | YTD tracking | P0 | Year-to-date calculations |
| PAY-009 | Garnishment processing | P1 | Court-ordered deductions |
| PAY-010 | PTO tracking | P1 | Time off management |

### 7.4 Technical Specifications

```sql
-- Employees Table
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    ssn_encrypted TEXT,
    date_of_birth DATE,
    hire_date DATE,
    termination_date DATE,
    employment_status EmploymentStatus DEFAULT 'active',
    employment_type EmploymentType NOT NULL,
    department_id UUID REFERENCES departments(id),
    job_title VARCHAR(255),
    manager_id UUID REFERENCES employees(id),
    pay_frequency PayFrequency NOT NULL,
    pay_type PayType NOT NULL,
    regular_pay_rate DECIMAL(18, 4),
    hourly_pay_rate DECIMAL(8, 4),
    overtime_eligible BOOLEAN DEFAULT FALSE,
    overtime_rate_multiplier DECIMAL(4, 2) DEFAULT 1.5,
    filing_status FilingStatus DEFAULT 'single',
    allowances INTEGER DEFAULT 0,
    additional_withholding DECIMAL(18, 4) DEFAULT 0,
    direct_deposit_info JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payroll Runs Table
CREATE TABLE payroll_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_number VARCHAR(50) NOT NULL UNIQUE,
    pay_period_start DATE NOT NULL,
    pay_period_end DATE NOT NULL,
    pay_date DATE NOT NULL,
    status PayrollRunStatus DEFAULT 'draft',
    total_gross_pay DECIMAL(18, 4) DEFAULT 0,
    total_net_pay DECIMAL(18, 4) DEFAULT 0,
    total_taxes DECIMAL(18, 4) DEFAULT 0,
    total_deductions DECIMAL(18, 4) DEFAULT 0,
    total_employees INTEGER DEFAULT 0,
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payroll Entries Table
CREATE TABLE payroll_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payroll_run_id UUID NOT NULL REFERENCES payroll_runs(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id),
    regular_hours DECIMAL(6, 2) DEFAULT 0,
    overtime_hours DECIMAL(6, 2) DEFAULT 0,
    double_time_hours DECIMAL(6, 2) DEFAULT 0,
    regular_pay DECIMAL(18, 4) DEFAULT 0,
    overtime_pay DECIMAL(18, 4) DEFAULT 0,
    double_time_pay DECIMAL(18, 4) DEFAULT 0,
    gross_pay DECIMAL(18, 4) DEFAULT 0,
    federal_tax DECIMAL(18, 4) DEFAULT 0,
    state_tax DECIMAL(18, 4) DEFAULT 0,
    local_tax DECIMAL(18, 4) DEFAULT 0,
    social_security DECIMAL(18, 4) DEFAULT 0,
    medicare DECIMAL(18, 4) DEFAULT 0,
    medicaid DECIMAL(18, 4) DEFAULT 0,
    total_taxes DECIMAL(18, 4) DEFAULT 0,
    pre_tax_deductions DECIMAL(18, 4) DEFAULT 0,
    post_tax_deductions DECIMAL(18, 4) DEFAULT 0,
    net_pay DECIMAL(18, 4) DEFAULT 0,
    ytd_gross_pay DECIMAL(18, 4) DEFAULT 0,
    ytd_net_pay DECIMAL(18, 4) DEFAULT 0,
    ytd_taxes DECIMAL(18, 4) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Deductions Table
CREATE TABLE deductions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    deduction_type DeductionType NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount_type AmountType NOT NULL,
    amount DECIMAL(18, 4),
    percentage DECIMAL(5, 4),
    is_pretax BOOLEAN DEFAULT FALSE,
    frequency DeductionFrequency NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    max_amount DECIMAL(18, 4),
    ytd_deducted DECIMAL(18, 4) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PTO Balances Table
CREATE TABLE pto_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    pto_type_id UUID NOT NULL REFERENCES pto_types(id),
    year INTEGER NOT NULL,
    accrual_rate DECIMAL(6, 4) DEFAULT 0,
    accrual_period AccrualPeriod NOT NULL,
    current_balance DECIMAL(8, 2) DEFAULT 0,
    accrued_this_year DECIMAL(8, 2) DEFAULT 0,
    used_this_year DECIMAL(8, 2) DEFAULT 0,
    carry_over DECIMAL(8, 2) DEFAULT 0,
    carry_over_expiry DATE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(employee_id, pto_type_id, year)
);

-- Enums
CREATE TYPE EmploymentStatus AS ENUM (
    'active', 'on_leave', 'terminated', 'suspended'
);

CREATE TYPE EmploymentType AS ENUM (
    'full_time', 'part_time', 'contractor', 'temporary', 'intern'
);

CREATE TYPE PayFrequency AS ENUM (
    'weekly', 'biweekly', 'semimonthly', 'monthly', 'annual'
);

CREATE TYPE PayType AS ENUM (
    'salary', 'hourly', 'commission', 'piece_rate'
);

CREATE TYPE FilingStatus AS ENUM (
    'single', 'married_filing_jointly', 'married_filing_separately', 'head_of_household'
);

CREATE TYPE PayrollRunStatus AS ENUM (
    'draft', 'calculating', 'ready_for_review', 'approved', 'processing', 'completed', 'failed', 'cancelled'
);

CREATE TYPE DeductionType AS ENUM (
    'health_insurance', 'dental_insurance', 'vision_insurance', '401k', 'hsa', 'fsa', 'life_insurance', 'disability', 'garnishment', 'union_dues', 'other'
);

CREATE TYPE AmountType AS ENUM (
    'fixed', 'percentage', 'hours'
);

CREATE TYPE DeductionFrequency AS ENUM (
    'per_pay_period', 'monthly', 'annual', 'one_time'
);

CREATE TYPE AccrualPeriod AS ENUM (
    'per_pay_period', 'monthly', 'quarterly', 'annually'
);
```

### 7.5 Implementation Plan

| Day | Task | Deliverable |
|-----|------|-------------|
| 1-2 | Create database migrations | `migrations/payroll/*.sql` |
| 3-4 | Implement payroll calculation engine | `services/payroll-calc.service.ts` |
| 5-6 | Implement payroll run processing | `services/payroll-run.service.ts` |
| 7 | Implement tax calculations | `services/tax-calc.service.ts` |
| 8-9 | Implement PTO tracking | `services/pto.service.ts` |
| 10 | Tests and reports | Complete |

### 7.6 Acceptance Criteria

- [ ] Payroll processing complete
- [ ] Tax calculations accurate
- [ ] Direct deposit supported
- [ ] PTO tracking functional
- [ ] 85%+ test coverage

## 8. Reporting Module Specification

### 8.1 Module Overview

**Directory:** `src/tools/reporting/`
**Priority:** P1-High
**Estimated Effort:** 2 weeks
**Dependencies:** All other modules

### 8.2 Purpose and Scope

The Reporting module generates all financial reports, statements, and analytics for the platform.

### 8.3 Functional Requirements

| Requirement ID | Description | Priority | Acceptance Criteria |
|----------------|-------------|----------|---------------------|
| REP-001 | Balance Sheet | P0 | Standard presentation |
| REP-002 | Income Statement | P0 | Multi-period comparison |
| REP-003 | Cash Flow Statement | P0 | Direct and indirect methods |
| REP-004 | Trial Balance | P0 | Period-end reporting |
| REP-005 | Custom reports | P1 | Report builder |
| REP-006 | Dashboard widgets | P1 | KPI visualizations |
| REP-007 | Scheduled reports | P1 | Automated delivery |
| REP-008 | Report export | P0 | PDF, Excel, CSV exports |
| REP-009 | Consolidated reports | P1 | Multi-entity consolidation |
| REP-010 | Variance reports | P0 | Budget vs actual |

### 8.4 Implementation Plan

| Day | Task | Deliverable |
|-----|------|-------------|
| 1-2 | Create report engine core | `services/report-engine.service.ts` |
| 3-4 | Implement financial statements | `services/financial-statements.service.ts` |
| 5-6 | Implement custom reports | `services/custom-report.service.ts` |
| 7-8 | Implement dashboard | `services/dashboard.service.ts` |
| 9-10 | Export and scheduling | Complete |

### 8.5 Acceptance Criteria

- [ ] All standard financial statements generated
- [ ] Custom report builder working
- [ ] Scheduled reports functional
- [ ] Multi-format export
- [ ] 85%+ test coverage

## 9. Implementation Dependencies

### 9.1 Shared Dependencies

All modules depend on the following shared services:

| Service | Description | Module |
|---------|-------------|--------|
| `Database` | Database connection and migrations | All |
| `EncryptionService` | Encryption at rest for sensitive data | All |
| `AuditLogger` | Audit trail logging | All |
| `AuthService` | Authentication and authorization | All |
| `ValidationService` | Input validation | All |
| `MoneyService` | Currency and precision handling | All |

### 9.2 External Dependencies

| Service | Purpose | Modules |
|---------|---------|---------|
| Plaid | Bank feed connectivity | Banking |
| Yodlee | Bank feed backup | Banking |
| Stripe | Payment processing | Invoicing, Expenses |
| OCR Service | Receipt scanning | Expenses |
| Exchange Rate API | Currency conversion | All (multi-currency) |

## 10. Testing Strategy

### 10.1 Unit Testing

- Each service requires 85%+ code coverage
- All business logic must be tested
- Edge cases and error conditions covered

### 10.2 Integration Testing

- Database operations tested with real SQLite
- API endpoints tested with supertest
- External services mocked with nock

### 10.3 End-to-End Testing

- Critical user workflows tested
- Payment flows tested with test credentials
- Reconciliation workflows tested

## 11. Security Requirements

### 11.1 Data Protection

- All PII encrypted at rest
- SSN stored with field-level encryption
- Bank credentials encrypted with AES-256

### 11.2 Access Control

- Role-based access to all modules
- Audit logging of all actions
- Session management with timeout

### 11.3 Compliance

- SOC 2 compliant logging
- GDPR data handling
- SOX audit trail requirements

## 12. Performance Requirements

### 12.1 Latency Targets

| Operation | Target | Maximum |
|-----------|--------|---------|
| Account queries | < 50ms | 200ms |
| Journal entries | < 100ms | 500ms |
| Report generation | < 500ms | 2s |
| Bank sync | < 1s | 5s |
| OCR processing | < 3s | 10s |

### 12.2 Throughput Targets

| Operation | Target |
|-----------|--------|
| Concurrent users | 500 |
| Transactions per second | 1000 |
| API requests per minute | 10000 |

## 13. Documentation Requirements

### 13.1 Required Documentation

| Document | Description | Owner |
|----------|-------------|-------|
| API Documentation | OpenAPI specs for all endpoints | Development |
| User Guide | End-user documentation | Tech Writer |
| Deployment Guide | Production deployment steps | DevOps |
| Runbook | Operational procedures | DevOps |
| Security Guide | Security procedures | Security |

## 14. Rollout Plan

### Phase 1: Foundation (Week 1-2)
- Implement Accounts module
- Implement Banking module
- Security hardening

### Phase 2: Core Operations (Week 3-4)
- Implement Budgeting module
- Implement Expenses module
- Implement Invoicing module

### Phase 3: Advanced Features (Week 5-6)
- Implement Payroll module
- Implement Reporting module
- Integration testing

### Phase 4: Production Readiness (Week 7)
- Performance testing
- Security audit
- Documentation finalization

## 15. Success Metrics

### 15.1 Technical Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Test Coverage | > 85% | Code coverage report |
| API Uptime | > 99.9% | Monitoring |
| Bug Count | < 10 critical | Issue tracker |
| Performance | All targets met | Load testing |

### 15.2 Business Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| User Adoption | TBD | User signups |
| Transaction Volume | TBD | Daily processed |
| Reconciliation Rate | > 95% | Automated matching |
| Invoice Collection | > 90% on time | DSO tracking |

## Appendix A: File Structure Template

```
src/tools/{module}/
├── interfaces/
│   ├── {module}.interface.ts
│   └── {module}.types.ts
├── services/
│   ├── {module}.service.ts
│   ├── {module}.repository.ts
│   └── {module}.validator.ts
├── controllers/
│   ├── {module}.controller.ts
│   └── {module}.router.ts
├── migrations/
│   ├── 001_initial_schema.sql
│   └── 002_seed_data.sql
├── templates/
│   ├── {module}-template-1.json
│   └── {module}-template-2.json
├── tests/
│   ├── unit/
│   │   ├── {module}.service.test.ts
│   │   └── {module}.validator.test.ts
│   ├── integration/
│   │   └── {module}.integration.test.ts
│   └── e2e/
│       └── {module}.e2e.test.ts
├── index.ts
└── README.md
```

## Appendix B: Reference Links

| Resource | URL |
|----------|-----|
| Plaid Documentation | https://plaid.com/docs/ |
| GAAP Standards | https://www.fasb.org/gaap |
| IRS Payroll Instructions | https://www.irs.gov/pub/irs-pdf/p15.pdf |
| SOC 2 Compliance | https://www.aicpa.org/soc2 |

---

**Document Control**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-27 | Magnolia Finance Team | Initial specification |

This document serves as the authoritative specification for all Magnolia-Finance tool modules. All implementations must adhere to these specifications, and any deviations require documented approval.
