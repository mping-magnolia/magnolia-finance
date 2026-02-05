import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { v4 as uuidv4 } from 'uuid';
import { accountService } from '../../../src/tools/accounts/services/account.service';
import { getDatabase, closeDatabase } from '../../../src/shared/utils/database.service';

describe('AccountService', () => {
    const testUserId = uuidv4();

    beforeAll(() => {
        getDatabase();
    });

    afterAll(() => {
        closeDatabase();
    });

    describe('createAccount', () => {
        it('should create an account successfully', async () => {
            const result = await accountService.createAccount({
                accountNumber: 'TEST-1000',
                name: 'Test Cash Account',
                type: 'asset',
                description: 'Test account for unit testing',
                currency: 'USD'
            }, testUserId);

            expect(result.success).toBe(true);
            expect(result.data).toBeDefined();
            expect(result.data!.accountNumber).toBe('TEST-1000');
            expect(result.data!.name).toBe('Test Cash Account');
            expect(result.data!.type).toBe('asset');
            expect(result.data!.balance).toBe(0);
        });

        it('should generate account number if not provided', async () => {
            const result = await accountService.createAccount({
                accountNumber: '',
                name: 'Auto Number Account',
                type: 'asset'
            }, testUserId);

            expect(result.success).toBe(true);
            expect(result.data!.accountNumber).toMatch(/^1\d{4}$/);
        });
    });

    describe('getAccountById', () => {
        it('should retrieve account by ID', async () => {
            const createResult = await accountService.createAccount({
                accountNumber: 'TEST-GET-001',
                name: 'Get By ID Test',
                type: 'liability'
            }, testUserId);

            const getResult = accountService.getAccountById(createResult.data!.id);

            expect(getResult).not.toBeNull();
            expect(getResult!.name).toBe('Get By ID Test');
        });

        it('should return null for non-existent account', () => {
            const result = accountService.getAccountById(uuidv4());
            expect(result).toBeNull();
        });
    });

    describe('listAccounts', () => {
        it('should list all accounts', async () => {
            await accountService.createAccount({ accountNumber: 'TEST-LIST-001', name: 'List Test 1', type: 'asset' }, testUserId);
            await accountService.createAccount({ accountNumber: 'TEST-LIST-002', name: 'List Test 2', type: 'liability' }, testUserId);

            const accounts = await accountService.listAccounts();

            expect(accounts.length).toBeGreaterThanOrEqual(2);
        });

        it('should filter accounts by type', async () => {
            const accounts = await accountService.listAccounts({ type: 'asset' });

            accounts.forEach(account => {
                expect(account.type).toBe('asset');
            });
        });
    });

    describe('updateAccount', () => {
        it('should update account name', async () => {
            const createResult = await accountService.createAccount({
                accountNumber: 'TEST-UPDATE-001',
                name: 'Update Test',
                type: 'expense'
            }, testUserId);

            const updateResult = await accountService.updateAccount(
                createResult.data!.id,
                { name: 'Updated Account Name' },
                testUserId
            );

            expect(updateResult.success).toBe(true);
            expect(updateResult.data!.name).toBe('Updated Account Name');
        });

        it('should not allow account to be its own parent', async () => {
            const createResult = await accountService.createAccount({
                accountNumber: 'TEST-PARENT-001',
                name: 'Parent Test',
                type: 'asset'
            }, testUserId);

            const updateResult = await accountService.updateAccount(
                createResult.data!.id,
                { parentAccountId: createResult.data!.id },
                testUserId
            );

            expect(updateResult.success).toBe(false);
            expect(updateResult.code).toBe('INVALID_PARENT_ACCOUNT');
        });
    });

    describe('getTrialBalance', () => {
        it('should generate balanced trial balance', async () => {
            const trialBalance = await accountService.getTrialBalance();

            expect(trialBalance.accounts.length).toBeGreaterThan(0);
            expect(trialBalance.isBalanced).toBe(true);
            expect(trialBalance.totalDebits).toBeGreaterThanOrEqual(0);
            expect(trialBalance.totalCredits).toBeGreaterThanOrEqual(0);
        });
    });

    describe('getAccountHierarchy', () => {
        it('should return account hierarchy', () => {
            const hierarchy = accountService.getAccountHierarchy();

            expect(Array.isArray(hierarchy)).toBe(true);
            hierarchy.forEach(item => {
                expect(item).toHaveProperty('account');
                expect(item).toHaveProperty('children');
                expect(item).toHaveProperty('level');
                expect(item).toHaveProperty('path');
            });
        });
    });
});
