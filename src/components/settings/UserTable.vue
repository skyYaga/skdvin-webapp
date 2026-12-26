<template>
  <v-card>
    <v-snackbar
      v-model="showHint"
      :color="hintColor"
      :timeout="5000"
    >
      {{ hintText }}
      <v-btn
        variant="text"
        @click="showHint = false"
      >
        {{ $t("ok") }}
      </v-btn>
    </v-snackbar>
    <v-dialog
      v-model="dialog"
      max-width="500px"
    >
      <v-card>
        <v-card-title class="text-h5">
          Benutzer bearbeiten
        </v-card-title>
        <v-card-text>
          <p>{{ currentUser.email }}</p>
          <v-select
            v-model="currentUser.roles"
            :items="roles"
            chips
            :label="$t('roles')"
            multiple
            :menu-props="{ 'max-height': '100px' }"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            variant="text"
            :disabled="loading"
            :loading="loading"
            @click="updateUser"
          >
            {{ $t("save") }}
          </v-btn>
          <v-spacer />
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-data-table
      :headers="headers"
      :items="users"
      :server-items-length="total"
      :loading="loading"
      :items-per-page="5"
      @update:options="handleOptionsUpdate"
    >
      <template #[`item.actions`]="{ item }">
        <v-btn
          icon="mdi-pencil"
          variant="text"
          density="comfortable"
          :aria-label="$t('a11y.edit', { name: item.email })"
          @click="editUser(item)"
        />
      </template>
      <template #[`item.roles`]="{ item }">
        <span
          v-for="role in item.roles"
          :key="role.id"
        >
          <v-chip>{{ role.name }}</v-chip>
        </span>
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuth0 } from '@auth0/auth0-vue';
import { useUsersStore } from "@/stores/users";

const { t } = useI18n();
const auth = useAuth0();
const usersStore = useUsersStore();

const total = ref(0);
const dialog = ref(false);
const currentUser = ref({});
const headers = computed(() => [
  { title: t("email.email"), key: "email" },
  { title: t("roles"), key: "roles" },
  { title: t("actions"), key: "actions", sortable: false },
]);
const hintText = ref("");
const hintColor = ref("");
const showHint = ref(false);
const loading = ref(true);
const roles = ref([]);
const users = ref([]);

const loadUsers = async (page = 1, itemsPerPage = 5) => {
  loading.value = true;
  let token = await auth.getAccessTokenSilently();
  let result = await usersStore.getUsers(page - 1, itemsPerPage, token);
  loading.value = false;
  if (result.payload != null) {
    users.value = result.payload.users;
    total.value = result.payload.total;
  }
};

const handleOptionsUpdate = ({ page, itemsPerPage }) => {
  loadUsers(page, itemsPerPage);
};

const loadRoles = async () => {
  loading.value = true;
  let result = await usersStore.getRoles(
    await auth.getAccessTokenSilently()
  );
  loading.value = false;
  if (result.payload != null) {
    let viewRoles = [];

    result.payload.forEach((role) => {
      viewRoles.push({ title: role.name, value: role });
    });

    roles.value = viewRoles;
  }
};

const editUser = (item) => {
  currentUser.value = JSON.parse(JSON.stringify(item));
  dialog.value = true;
};

const updateUser = async () => {
  loading.value = true;
  let result = await usersStore.updateUser(
    currentUser.value,
    await auth.getAccessTokenSilently()
  );
  dialog.value = false;
  loading.value = false;
  if (result == "") {
    hintText.value = t("user.update.successful");
    hintColor.value = "success";
  } else {
    hintText.value = t("user.update.error");
    hintColor.value = "error";
  }
  showHint.value = true;
  await loadUsers();
};

onMounted(async () => {
  await loadRoles();
});
</script>
