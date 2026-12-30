<template>
  <v-container fluid>
    <v-form>
      <v-card>
        <v-card-title>{{ $t("settings.language") }}</v-card-title><v-card-text>
          <v-row>
            <v-col
              v-for="(languageSetting, index) in tmpLanguageSettings"
              :key="index"
              cols="12"
              md="6"
            >
              <v-card>
                <v-card-title>{{ index }}</v-card-title>
                <v-card-text>
                  <h2>{{ $t("dropzone.dropzone") }}</h2>
                  <v-row>
                    <v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.name"
                        :label="$t('dropzone.name')"
                        @update:model-value="updateLanguageSettings()"
                      /> </v-col
                    ><v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.email"
                        :label="$t('email.email')"
                        @update:model-value="updateLanguageSettings()"
                      /> </v-col
                    ><v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.phone"
                        :label="$t('tel')"
                        @update:model-value="updateLanguageSettings()"
                      /> </v-col
                    ><v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.mobile"
                        :label="$t('mobile')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                  </v-row>
                  <v-divider class="ma-10" />
                  <h2 class="mb-3">
                    {{ $t("settings.system") }}
                  </h2>
                  <v-row>
                    <v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.priceListUrl"
                        :label="$t('pricelist.url')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-text-field
                        v-model="
                          languageSetting.dropzone.transportationAgreementUrl
                        "
                        :label="$t('transportationAgreement.url')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.dropzone.bookingSuccessUrl"
                        :label="$t('settings.bookingSuccessUrl')"
                        :hint="$t('settings.bookingSuccessUrlHint')"
                        :rules="urlRules"
                        persistent-hint
                        placeholder="https://"
                        type="url"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-text-field
                        v-model="languageSetting.homepageHintTitle"
                        :label="$t('homepageHint.title')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-textarea
                        v-model="languageSetting.homepageHint"
                        variant="outlined"
                        rows="2"
                        auto-grow
                        :label="$t('homepageHint.hint')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-textarea
                        v-model="languageSetting.additionalReminderHint"
                        variant="outlined"
                        rows="2"
                        auto-grow
                        :label="$t('additionalReminderHint.hint')"
                        @update:model-value="updateLanguageSettings()"
                      />
                    </v-col>
                  </v-row>
                  <v-divider class="ma-10" />
                  <h2 class="mb-3">
                    {{ $t("faq.faq") }}
                  </h2>
                  <v-expansion-panels>
                    <v-expansion-panel
                      v-for="(pair, faqIndex) in languageSetting.faq"
                      :key="faqIndex"
                    >
                      <v-expansion-panel-title>
                        {{ pair.id }}.
                        {{ pair.question }}
                      </v-expansion-panel-title>
                      <v-expansion-panel-text>
                        <v-row>
                          <v-col cols="2">
                            <v-text-field
                              v-model="pair.id"
                              type="number"
                              @update:model-value="updateLanguageSettings()"
                            />
                          </v-col>
                          <v-col cols="10">
                            <v-text-field
                              v-model="pair.question"
                              :label="$t('faq.question')"
                              @update:model-value="updateLanguageSettings()"
                            />
                          </v-col>
                          <v-col cols="12">
                            <v-textarea
                              v-model="pair.answer"
                              variant="outlined"
                              rows="3"
                              auto-grow
                              :label="$t('faq.answer')"
                              @update:model-value="updateLanguageSettings()"
                            />
                          </v-col>
                        </v-row>
                        <v-row>
                          <v-spacer /><v-btn
                            icon="mdi-delete"
                            variant="text"
                            :aria-label="
                              $t('a11y.deleteFaq', { num: faqIndex + 1 })
                            "
                            @click="deleteFaq(languageSetting.faq, faqIndex)"
                          />
                        </v-row>
                      </v-expansion-panel-text>
                    </v-expansion-panel>
                  </v-expansion-panels>
                  <v-btn class="mt-3" @click="addFaq(languageSetting.faq)">
                    {{ $t("faq.add") }}
                  </v-btn>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-form>
  </v-container>
</template>

<script setup>
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { urlRulesOptional } from "../../shared/rules";

const props = defineProps({
  languageSettings: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["update-language-settings"]);

const urlRules = urlRulesOptional(useI18n());

const tmpLanguageSettings = ref(
  JSON.parse(JSON.stringify(props.languageSettings)),
);

const addFaq = (faq) => {
  faq.push({ id: "", question: "", answer: "" });
  updateLanguageSettings();
};

const deleteFaq = (faq, id) => {
  faq.splice(id, 1);
  updateLanguageSettings();
};

const updateLanguageSettings = () => {
  emit("update-language-settings", tmpLanguageSettings.value);
};

watch(
  () => props.languageSettings,
  (val) => {
    tmpLanguageSettings.value = JSON.parse(JSON.stringify(val));
  },
);
</script>
