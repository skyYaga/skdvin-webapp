import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";
import { createVuetify } from "vuetify";
import * as directives from "vuetify/directives";
import { en, de } from "vuetify/locale";

// Import components individually to avoid LoaderSlot compatibility issues
import { VApp } from 'vuetify/components/VApp';
import { VAppBar, VAppBarNavIcon, VAppBarTitle } from 'vuetify/components/VAppBar';
import { VMain } from 'vuetify/components/VMain';
import { VContainer, VRow, VCol, VSpacer } from 'vuetify/components/VGrid';
import { VCard, VCardTitle, VCardText, VCardActions } from 'vuetify/components/VCard';
import { VBtn } from 'vuetify/components/VBtn';
import { VIcon } from 'vuetify/components/VIcon';
import { VTextField } from 'vuetify/components/VTextField';
import { VTextarea } from 'vuetify/components/VTextarea';
import { VSelect } from 'vuetify/components/VSelect';
import { VInput } from 'vuetify/components/VInput';
import { VCheckbox } from 'vuetify/components/VCheckbox';
import { VRadio } from 'vuetify/components/VRadio';
import { VRadioGroup } from 'vuetify/components/VRadioGroup';
import { VSwitch } from 'vuetify/components/VSwitch';
import { VList, VListItem, VListItemTitle, VListGroup } from 'vuetify/components/VList';
import { VNavigationDrawer } from 'vuetify/components/VNavigationDrawer';
import { VMenu } from 'vuetify/components/VMenu';
import { VDialog } from 'vuetify/components/VDialog';
import { VAlert } from 'vuetify/components/VAlert';
import { VDataTable } from 'vuetify/components/VDataTable';
import { VExpansionPanels, VExpansionPanel, VExpansionPanelTitle, VExpansionPanelText } from 'vuetify/components/VExpansionPanel';
import { VChip } from 'vuetify/components/VChip';
import { VForm } from 'vuetify/components/VForm';
import { VDivider } from 'vuetify/components/VDivider';
import { VToolbar, VToolbarTitle } from 'vuetify/components/VToolbar';
import { VDatePicker } from 'vuetify/components/VDatePicker';
import { VProgressCircular } from 'vuetify/components/VProgressCircular';
import { VOverlay } from 'vuetify/components/VOverlay';
import { VFooter } from 'vuetify/components/VFooter';
import { VSnackbar } from 'vuetify/components/VSnackbar';
import { VTooltip } from 'vuetify/components/VTooltip';
import { VTable } from 'vuetify/components/VTable';

const components = {
  VApp,
  VAppBar,
  VAppBarNavIcon,
  VAppBarTitle,
  VMain,
  VContainer,
  VRow,
  VCol,
  VCard,
  VCardTitle,
  VCardText,
  VCardActions,
  VBtn,
  VIcon,
  VInput,
  VTextField,
  VTextarea,
  VSelect,
  VCheckbox,
  VRadio,
  VRadioGroup,
  VSwitch,
  VList,
  VListItem,
  VListItemTitle,
  VListGroup,
  VNavigationDrawer,
  VMenu,
  VDialog,
  VAlert,
  VDataTable,
  VExpansionPanels,
  VExpansionPanel,
  VExpansionPanelTitle,
  VExpansionPanelText,
  VChip,
  VForm,
  VSpacer,
  VDivider,
  VToolbar,
  VToolbarTitle,
  VDatePicker,
  VProgressCircular,
  VOverlay,
  VFooter,
  VSnackbar,
  VTooltip,
  VTable,
};

export default createVuetify({
  components,
  directives,
  ssr: false,
  locale: {
    locale: "de",
    fallback: "en",
    messages: { en, de },
  },
  icons: {
    defaultSet: "mdi",
  },
  theme: {
    defaultTheme: "light",
    themes: {
      light: {
        colors: {
          primary: "#f44336",
          secondary: "#607d8b",
          accent: "#3f51b5",
          error: "#ff5722",
          warning: "#ff9800",
          info: "#03a9f4",
          success: "#4caf50",
        },
      },
    },
  },
  defaults: {
    VBtn: {
      style: [{ textTransform: 'none' }],
    },
    VCard: {
      elevation: 2,
    },
    VTextField: {
      density: 'comfortable',
    },
    VSelect: {
      density: 'comfortable',
    },
    VTextarea: {
      density: 'comfortable',
    },
    VCheckbox: {
      density: 'comfortable',
    },
    VSwitch: {
      density: 'comfortable',
    },
    VDataTable: {
      density: 'comfortable',
    },
    VList: {
      density: 'compact',
    },
    VListItem: {
      density: 'compact',
    },
  },
});
