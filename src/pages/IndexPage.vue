<template>
  <q-page class="q-pa-md">
    <div class="flex align-center" style="gap: 16px">
      <div class="text-h6">Учетные записи</div>
      <q-btn outline color="primary" icon="add" @click="addRow" />
    </div>

    <div class="flex align-center" style="gap: 16px">
      <q-icon name="info" color="primary" size="24px" />
      <div class="text-subtitle1 text-primary">
        Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;
      </div>
    </div>

    <q-table :rows="rows" :columns="columns" row-key="id" flat class="q-mt-md" hide-bottom>
      <!-- Метки -->
      <template v-slot:body-cell-labels="props">
        <q-td>
          <q-input
            v-model="props.row.labels"
            outlined
            dense
            @blur="props.row.labels = props.row.labels.slice(0, 50)"
            style="padding-bottom: 20px"
          />
        </q-td>
      </template>

      <!-- Тип -->
      <template v-slot:body-cell-type="props">
        <q-td>
          <q-select
            v-model="props.row.type"
            :options="['Локальная', 'LDAP']"
            outlined
            dense
            @update:model-value="() => onTypeChange(props.row)"
            style="padding-bottom: 20px"
          />
        </q-td>
      </template>

      <!-- Логин -->
      <template v-slot:body-cell-login="props">
        <q-td>
          <q-input
            v-model="props.row.login"
            outlined
            dense
            :rules="[(val) => !!val || 'Логин обязателен']"
            @blur="validateAndSave(props.row)"
            :class="{ 'q-field--error': props.row.errors.login }"
          />
        </q-td>
      </template>

      <!-- Пароль -->
      <template v-slot:body-cell-password="props">
        <q-td>
          <q-input
            v-if="props.row.type === 'Локальная'"
            v-model="props.row.password"
            outlined
            dense
            :type="props.row.showPassword ? 'text' : 'password'"
            @blur="validateAndSave(props.row)"
            :class="{ 'q-field--error': props.row.errors.password }"
            :rules="[(val) => !!val || 'Пароль обязателен']"
          >
            <template v-slot:append>
              <q-btn
                dense
                flat
                round
                :icon="props.row.showPassword ? 'visibility_off' : 'visibility'"
                @click="props.row.showPassword = !props.row.showPassword"
              />
            </template>
          </q-input>
        </q-td>
      </template>

      <!-- Действия -->
      <template v-slot:body-cell-actions="props">
        <q-td>
          <q-btn
            icon="delete"
            flat
            color="negative"
            @click="removeRow(props.row.id)"
            style="padding-bottom: 20px"
          />
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAccountsStore } from '../stores/accounts';
import type { Account } from '../stores/accounts';

interface Row {
  id: number;
  labels: string;
  type: 'Локальная' | 'LDAP';
  login: string;
  password: string | null;
  showPassword: boolean;
  errors: { login: boolean; password: boolean };
}

const store = useAccountsStore();
store.load();

const rows = ref<Row[]>(
  store.accounts.map((a) => ({
    id: a.id,
    labels: a.labels,
    type: a.type,
    login: a.login,
    password: a.password,
    showPassword: false,
    errors: { login: false, password: false },
  })),
);

let idCounter = rows.value.length + 1;

const columns: {
  name: string;
  label: string;
  field: string;
  align?: 'left' | 'center' | 'right';
}[] = [
  { name: 'labels', label: 'Метки', field: 'labels', align: 'left' },
  { name: 'type', label: 'Тип записи', field: 'type', align: 'left' },
  { name: 'login', label: 'Логин *', field: 'login', align: 'left' },
  { name: 'password', label: 'Пароль *', field: 'password', align: 'left' },
  { name: 'actions', label: '', field: 'actions', align: 'left' },
];

// Добавление новой строки
function addRow() {
  const newRow: Row = {
    id: idCounter++,
    labels: '',
    type: 'Локальная',
    login: '',
    password: '',
    showPassword: false,
    errors: { login: false, password: false },
  };

  rows.value.push(newRow);
}

// Удаление строки
function removeRow(id: number) {
  rows.value = rows.value.filter((r) => r.id !== id);
  store.remove(id);
}

// Валидация и сохранение строки
function validateAndSave(row: Row) {
  row.errors.login = !row.login;
  row.errors.password = row.type === 'Локальная' ? !row.password : false;

  if (!row.errors.login && !row.errors.password) {
    const labelsArray = row.labels
      .split(';')
      .map((l) => l.trim())
      .filter((l) => l)
      .map((l) => ({ text: l }));

    const account: Account = {
      id: row.id,
      labels: row.labels,
      labelsArray,
      type: row.type,
      login: row.login,
      password: row.password,
    };

    const existing = store.accounts.find((a) => a.id === row.id);
    if (existing) {
      store.update(account);
    } else {
      store.add(account);
    }
  }
}

// Обработка смены типа LDAP/Локальная
function onTypeChange(row: Row) {
  if (row.type === 'LDAP') {
    row.password = null;
    row.showPassword = false;
  } else if (row.type === 'Локальная' && row.password === null) {
    row.password = '';
  }
  validateAndSave(row);
}

import { watch } from 'vue';

watch(
  rows,
  (newRows) => {
    newRows.forEach((row) => validateAndSave(row));
  },
  { deep: true },
);

// При монтировании — обновляем rows из store
onMounted(() => {
  rows.value = store.accounts.map((a) => ({
    id: a.id,
    labels: a.labels,
    type: a.type,
    login: a.login,
    password: a.password,
    showPassword: false,
    errors: { login: false, password: false },
  }));
});
</script>
