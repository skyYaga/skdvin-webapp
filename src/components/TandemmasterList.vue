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
      :items="tandemmaster"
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
      <template #[`item.handcam`]="{ item }">
        <v-checkbox
          v-model="item.handcam"
          disabled
          hide-details
        />
      </template>
      <template #top>
        <v-toolbar
          flat
          color="white"
        >
          <v-toolbar-title>
            {{
              $t("tandemmaster.tandemmaster")
            }}
          </v-toolbar-title>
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
                  $t("tandemmaster.add")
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
                  <EditTandemmaster
                    :tandemmaster="editedItem"
                    @update-tandemmaster="editedItem = $event"
                  />
                </v-form>
              </v-card-text>

              <v-card-actions>
                <v-spacer />
                <v-btn
                  color="blue-darken-1"
                  variant="text"
                  @click="close"
                >
                  {{
                    $t("cancel")
                  }}
                </v-btn>
                <v-btn
                  color="blue-darken-1"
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
        <v-icon
          size="small"
          class="mr-2"
          @click="editTandemmaster(item)"
        >
          mdi-pencil
        </v-icon>
        <v-icon
          size="small"
          class="mr-2"
          @click="deleteItem(item)"
        >
          mdi-delete
        </v-icon>
        <v-icon
          size="small"
          @click="assignTandemmaster(item)"
        >
          mdi-calendar-month
        </v-icon>
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useTandemmasterStore } from "@/stores/tandemmaster";
import EditTandemmaster from "./EditTandemmaster.vue";

const props = defineProps({
  tandemmaster: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
});

const emit = defineEmits(["handle-assign-click"]);

const { t } = useI18n();
const auth = useAuth0();
const tandemmasterStore = useTandemmasterStore();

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
  { title: t("handcam.handcam"), key: "handcam" },
  { title: t("actions"), key: "actions", sortable: false },
]);

const editedItem = ref({
  firstName: "",
  lastName: "",
  email: "",
  tel: "",
  handcam: false,
});

const defaultItem = {
  firstName: "",
  lastName: "",
  email: "",
  tel: "",
  handcam: false,
};

const formTitle = computed(() => {
  return editedIndex.value === -1
    ? t("tandemmaster.add")
    : t("tandemmaster.edit");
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
    await updateTandemmaster();
  } else {
    await saveTandemmaster();
  }
}

function editTandemmaster(item) {
  editedIndex.value = props.tandemmaster.indexOf(item);
  editedItem.value = Object.assign({}, item);
  dialog.value = true;
}

async function deleteItem(item) {
  if (
    confirm(
      t("tandemmaster.delete.question", {
        firstName: item.firstName,
        lastName: item.lastName,
      })
    )
  ) {
    await deleteTandemmaster(item);
  }
}

async function saveTandemmaster() {
  const { valid } = await form.value.validate();
  if (valid) {
    updating.value = true;
    let result = await tandemmasterStore.addTandemmaster(
      editedItem.value,
      await auth.getAccessTokenSilently()
    );
    updating.value = false;
    if (result.success) {
      hintText.value = t("tandemmaster.save.successful");
      hintColor.value = "green";
      close();
    } else {
      hintText.value = t("tandemmaster.save.error");
      hintColor.value = "red";
    }
    showHint.value = true;
  }
}

async function updateTandemmaster() {
  const { valid } = await form.value.validate();
  if (valid) {
    updating.value = true;
    let result = await tandemmasterStore.updateTandemmaster(
      editedItem.value,
      await auth.getAccessTokenSilently()
    );
    updating.value = false;
    if (result.success) {
      hintText.value = t("tandemmaster.update.successful");
      hintColor.value = "green";
      close();
    } else {
      hintText.value = t("tandemmaster.update.error");
      hintColor.value = "red";
    }
    showHint.value = true;
  }
}

async function deleteTandemmaster(item) {
  updating.value = true;
  let result = await tandemmasterStore.deleteTandemmaster(
    item.id,
    await auth.getAccessTokenSilently()
  );
  updating.value = false;
  if (result.success) {
    hintText.value = t("tandemmaster.delete.successful");
    hintColor.value = "green";
  } else {
    hintText.value = t("tandemmaster.delete.error");
    hintColor.value = "red";
  }
  showHint.value = true;
}

function assignTandemmaster(item) {
  emit("handle-assign-click", item);
}
</script>
