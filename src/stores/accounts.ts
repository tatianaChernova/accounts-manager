// stores/accounts.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Account {
  id: number;
  labels: string; // хранится в виде исходной строки в таблице
  labelsArray: { text: string }[]; // массив объектов для сохранения
  type: 'Локальная' | 'LDAP';
  login: string;
  password: string | null;
}

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([]);

  // Загрузка из localStorage
  function load() {
    const data = localStorage.getItem('accounts');
    if (data) accounts.value = JSON.parse(data);
  }

  // Сохранение в localStorage
  function save() {
    localStorage.setItem('accounts', JSON.stringify(accounts.value));
  }

  function add(account: Account) {
    accounts.value.push(account);
    save();
  }

  function update(account: Account) {
    const index = accounts.value.findIndex((a) => a.id === account.id);
    if (index !== -1) accounts.value[index] = account;
    save();
  }

  function remove(id: number) {
    accounts.value = accounts.value.filter((a) => a.id !== id);
    save();
  }

  return { accounts, load, save, add, update, remove };
});
