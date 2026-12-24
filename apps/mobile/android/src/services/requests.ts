import { apiRequest } from '@/services/api-client';

type BranchLookup = { id: number; branch_name: string };
type BankLookup = { id: number; bank_name: string; branches: BranchLookup[] };
type UserLookup = { id: number; name: string };
type ListResponse<T> = { status: true; count: number; data: T[] };

export type CreateRequestInput = {
  entityName: string;
  entityType: string;
  services: string;
  tsp: string;
  bankName: string;
  branchName: string;
  assignedByName: string;
};

type CreateAccountResponse = { status: true; status_code: number; data: { id: number } };

export async function createRequest(input: CreateRequestInput): Promise<CreateAccountResponse> {
  const [bank, branch] = await resolveBankAndBranch(input.bankName, input.branchName);
  const usersResponse = await apiRequest<ListResponse<UserLookup>>('/user/get_assigned_by');
  const assignedBy = findByName(usersResponse.data, input.assignedByName, (item) => item.name);
  if (!assignedBy) {
    throw new Error('Enter the name of an internal user available in the backend.');
  }

  return apiRequest<CreateAccountResponse>('/accounts/', {
    method: 'POST',
    body: accountPayload(input, bank.id, branch.id, assignedBy.id),
  });
}

export async function updateRequest(input: CreateRequestInput, accountId: number) {
  const [bank, branch] = await resolveBankAndBranch(input.bankName, input.branchName);
  return apiRequest(`/accounts/${accountId}`, {
    method: 'PUT',
    body: accountPayload(input, bank.id, branch.id),
  });
}

export async function deleteRequest(accountId: number) {
  return apiRequest(`/accounts/${accountId}`, { method: 'DELETE' });
}

async function resolveBankAndBranch(bankName: string, branchName: string) {
  const banksResponse = await apiRequest<ListResponse<BankLookup>>('/banks/');
  const bank = findByName(banksResponse.data, bankName, (item) => item.bank_name);
  if (!bank) {
    throw new Error('Enter a bank name available in the backend.');
  }

  const branch = findByName(bank.branches, branchName, (item) => item.branch_name);
  if (!branch) {
    throw new Error(`Enter a branch available under ${bank.bank_name}.`);
  }

  return [bank, branch] as const;
}

function accountPayload(input: CreateRequestInput, bankId: number, branchId: number, assignedById?: number) {
  return {
    entity_name: input.entityName,
    entity_type: input.entityType,
    bank_id: bankId,
    services: input.services,
    tsp: input.tsp,
    branch_id: branchId,
    ...(assignedById === undefined ? {} : { assigned_by: assignedById }),
  };
}

function findByName<T>(items: T[], name: string, getName: (item: T) => string) {
  const normalizedName = name.trim().toLocaleLowerCase();
  return items.find((item) => getName(item).trim().toLocaleLowerCase() === normalizedName);
}
