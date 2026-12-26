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
    <v-data-table
      :headers="headers"
      :items="videoflyer"
      :search="search"
      :loading="loading"
    >
      <template #[`item.favorite`]="{ item }">
        <v-icon
          v-if="item.favorite"
          color="primary"
        >
          mdi-star
        </v-icon>
      </template>
      <template #[`item.picAndVid`]="{ item }">
        <v-checkbox
          v-model="item.picAndVid"
          disabled
          hide-details
        />
      </template><template #top>
        <v-toolbar
          flat
          color="white"
        >
          <v-toolbar-title>{{ $t("videoflyer.videoflyer") }}</v-toolbar-title>
          <v-divider
            class="mx-4"
            inset
            vertical
          />
          <v-text-field
            v-model="search"
            append-icon="mdi-magnify"
            :label="$t('search')"
            single-line
            hide-details
          />
          <v-spacer />
          <v-dialog
            v-model="dialog"
            max-width="500px"
          >
            <template #activator="{ props: activatorProps }">
              <v-btn
                color="primary"
                class="mb-2"
                v-bind="activatorProps"
              >
                {{
                  $t("videoflyer.add")
                }}
              </v-btn>
            </template>
            <v-card>
              <v-card-title>
                <span class="text-h5">{{ formTitle }}</span>
              </v-card-title>

              <v-card-text>
                <v-form
                  ref="form"
                  v-model="valid"
                >
                  <EditVideoflyer
                    :videoflyer="editedItem"
                    @update-videoflyer="editedItem = $event"
                  />
                </v-form>
              </v-card-text>

              <v-card-actions>
                <v-spacer />
                <v-btn
                  color="primary"
                  variant="text"
                  @click="close"
                >
                  {{
                    $t("cancel")
                  }}
                </v-btn>
                <v-btn
                  color="primary"
                  variant="text"
                  @click="save"
                >
                  {{
                    $t("save")
                  }}
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
        </v-toolbar>
      </template>
      <template #[`item.actions`]="{ item }">
        <v-btn
          icon="mdi-pencil"
          variant="text"
          density="comfortable"
          :aria-label="$t('a11y.edit', { name: `${item.firstName} ${item.lastName}` })"
          @click="editVideoflyer(item)"
        />
        <v-btn
          icon="mdi-delete"
          variant="text"
          density="comfortable"
          :aria-label="$t('a11y.delete', { name: `${item.firstName} ${item.lastName}` })"
          @click="deleteItem(item)"
        />
        <v-btn
          icon="mdi-calendar-month"
          variant="text"
          density="comfortable"
          :aria-label="$t('a11y.assign', { name: `${item.firstName} ${item.lastName}` })"
          @click="assignVideoflyer(item)"
        />
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useVideoflyerStore } from "@/stores/videoflyer";
import EditVideoflyer from "./EditVideoflyer.vue";

const props = defineProps({
  videoflyer: {
    type: Array,
    default: function () {
      return [];
    },
  },
  loading: Boolean,
});

const emit = defineEmits(["handle-assign-click"]);

const { t } = useI18n();
const auth = useAuth0();
const videoflyerStore = useVideoflyerStore();

const valid = ref(false);
const dialog = ref(false);
const hintText = ref("");
const hintColor = ref("");
const showHint = ref(false);
const editedIndex = ref(-1);
const search = ref("");
const updating = ref(false);
const form = ref(null);

const headers = computed(() => [
  { title: t("favorite"), key: "favorite" },
  { title: t("firstName"), key: "firstName" },
  { title: t("lastName"), key: "lastName" },
  { title: t("email.email"), key: "email" },
  { title: t("tel"), key: "tel" },
  { title: t("picAndVid.picAndVid"), key: "picAndVid" },
  { title: t("actions"), key: "actions", sortable: false },
]);

const editedItem = ref({
  firstName: "",
  lastName: "",
  email: "",
  tel: "",
  picAndVid: false,
});

const defaultItem = {
  firstName: "",
  lastName: "",
  email: "",
  tel: "",
  picAndVid: false,
};

const formTitle = computed(() => {
  return editedIndex.value === -1
    ? t("videoflyer.add")
    : t("videoflyer.edit");
});

watch(dialog, (val) => {
  val || close();
});

function close() {
  dialog.value = false;
  setTimeout(() => {
    editedItem.value = Object.assign({}, defaultItem);
    editedIndex.value = -1;
  }, 300);
}

async function save() {
  if (editedIndex.value > -1) {
    await updateVideoflyer();
  } else {
    await saveVideoflyer();
  }
}

function editVideoflyer(item) {
  editedIndex.value = props.videoflyer.indexOf(item);
  editedItem.value = Object.assign({}, item);
  dialog.value = true;
}

async function deleteItem(item) {
  if (
    confirm(
      t("videoflyer.delete.question", {
        firstName: item.firstName,
        lastName: item.lastName,
      })
    )
  ) {
    await deleteVideoflyer(item);
  }
}

async function saveVideoflyer() {
  const { valid } = await form.value.validate();
  if (valid) {
    updating.value = true;
    let result = await videoflyerStore.addVideoflyer(
      editedItem.value,
      await auth.getAccessTokenSilently()
    );
    updating.value = false;
    if (result.success) {
      hintText.value = t("videoflyer.save.successful");
      hintColor.value = "success";
      close();
    } else {
      hintText.value = t("videoflyer.save.error");
      hintColor.value = "error";
    }
    showHint.value = true;
  }
}

async function updateVideoflyer() {
  const { valid } = await form.value.validate();
  if (valid) {
    updating.value = true;
    let result = await videoflyerStore.updateVideoflyer(
      editedItem.value,
      await auth.getAccessTokenSilently()
    );
    updating.value = false;
    if (result.success) {
      hintText.value = t("videoflyer.update.successful");
      hintColor.value = "success";
      close();
    } else {
      hintText.value = t("videoflyer.update.error");
      hintColor.value = "error";
    }
    showHint.value = true;
  }
}

async function deleteVideoflyer(item) {
  updating.value = true;
  let result = await videoflyerStore.deleteVideoflyer(
    item.id,
    await auth.getAccessTokenSilently()
  );
  updating.value = false;
  if (result.success) {
    hintText.value = t("videoflyer.delete.successful");
    hintColor.value = "success";
  } else {
    hintText.value = t("videoflyer.delete.error");
    hintColor.value = "error";
  }
  showHint.value = true;
}

function assignVideoflyer(item) {
  emit("handle-assign-click", item);
}
</script>
