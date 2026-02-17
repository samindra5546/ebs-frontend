// font imports
import '@fontsource-variable/cairo';
import '@fontsource-variable/montserrat';
import '@fontsource-variable/nunito';
import '@fontsource-variable/open-sans';
import '@fontsource/poppins/100.css';
import '@fontsource/poppins/200.css';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/poppins/900.css';
import '@fontsource/roboto';

// module imports
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer
} from 'react';
import { Slide, ToastContainer } from 'react-toastify';
import { debounce } from '../utilities/helperUtils';
import { dezThemeSet } from './ThemeDemo';
import { ACTIVE_THEME, applyTheme } from './themeMap';

export const ThemeContext = createContext();
const reducer = (previousState, updatedState) => ({
  ...previousState,
  ...updatedState
});

const initialState = {
  sideBarStyle: { value: 'full', label: 'Full' },
  sidebarposition: { value: 'fixed', label: 'Fixed' },
  headerposition: { value: 'fixed', label: 'Fixed' },
  sidebarLayout: { value: 'vertical', label: 'Vertical' },
  direction: { value: 'ltr', label: 'LTR' },
  primaryColor: 'color_1',
  secondaryColor: 'color_1',
  navigationHader: 'color_4',
  haderColor: 'color_1',
  sidebarColor: 'color_4',
  background: { value: 'light', label: 'Light' },
  containerPositionSize: { value: 'wide-boxed', label: 'Wide Boxed' },
  selectedTheme: 'light',
  iconHover: false,
  menuToggle: false,
  windowWidth: 0,
  windowHeight: 0
};

const ThemeContextProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    sideBarStyle,
    sidebarposition,
    headerposition,
    sidebarLayout,
    direction,
    primaryColor,
    secondaryColor,
    navigationHader,
    haderColor,
    sidebarColor,
    background,
    containerPositionSize,
    selectedTheme,
    iconHover,
    menuToggle,
    windowWidth,
    windowHeight
  } = state;

  const body = document.querySelector('body');

  // layout
  const layoutOption = [
    { value: 'vertical', label: 'Vertical' },
    { value: 'horizontal', label: 'Horizontal' }
  ];
  const sideBarOption = [
    { value: 'compact', label: 'Compact' },
    { value: 'full', label: 'Full' },
    { value: 'mini', label: 'Mini' },
    { value: 'modern', label: 'Modern' },
    { value: 'overlay', label: 'Overlay' },
    { value: 'icon-hover', label: 'Icon-hover' }
  ];
  const backgroundOption = [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' }
  ];
  const sidebarpositions = [
    { value: 'fixed', label: 'Fixed' },
    { value: 'static', label: 'Static' }
  ];
  const headerPositions = [
    { value: 'fixed', label: 'Fixed' },
    { value: 'static', label: 'Static' }
  ];
  const containerPosition = [
    { value: 'wide-boxed', label: 'Wide Boxed' },
    { value: 'boxed', label: 'Boxed' },
    { value: 'wide', label: 'Wide' }
  ];
  const colors = [
    'color_1',
    'color_2',
    'color_3',
    'color_4',
    'color_5',
    'color_6',
    'color_7',
    'color_8',
    'color_9',
    'color_10',
    'color_11',
    'color_12'
    //"color_13",
    //"color_14",
    //"color_15",
  ];
  const directionPosition = [
    { value: 'ltr', label: 'LTR' },
    { value: 'rtl', label: 'RTL' }
  ];
  const fontFamily = [
    { value: 'poppins', label: 'Poppins' },
    { value: 'roboto', label: 'Roboto' },
    { value: 'nunito', label: 'Nunito' },
    { value: 'opensans', label: 'Open Sans' },
    { value: 'HelveticaNeue', label: 'HelveticaNeue' }
  ];
  const changePrimaryColor = (name) => {
    dispatch({ primaryColor: name });
    body.setAttribute('data-primary', name);
  };
  const changeSecondaryColor = (name) => {
    dispatch({ secondaryColor: name });
    body.setAttribute('data-secondary', name);
  };
  const changeNavigationHader = (name) => {
    dispatch({ navigationHader: name });
    body.setAttribute('data-nav-headerbg', name);
  };
  const chnageHaderColor = (name) => {
    dispatch({ haderColor: name });
    body.setAttribute('data-headerbg', name);
  };
  const chnageSidebarColor = (name) => {
    dispatch({ sidebarColor: name });
    body.setAttribute('data-sidebarbg', name);
  };
  const changeSideBarPostion = (name) => {
    dispatch({ sidebarposition: name });
    body.setAttribute('data-sidebar-position', name.value);
  };
  const changeDirectionLayout = (name) => {
    dispatch({ direction: name });
    body.setAttribute('direction', name.value);
    let html = document.querySelector('html');
    html.setAttribute('dir', name.value);
    html.className = name.value;
  };
  const changeSideBarLayout = (name) => {
    if (name.value === 'horizontal') {
      if (sideBarStyle.value === 'overlay') {
        dispatch({ sidebarLayout: name });
        body.setAttribute('data-layout', name.value);
        dispatch({ sideBarStyle: { value: 'full', label: 'Full' } });
        body.setAttribute('data-sidebar-style', 'full');
      } else {
        dispatch({ sidebarLayout: name });
        body.setAttribute('data-layout', name.value);
      }
    } else {
      dispatch({ sidebarLayout: name });
      body.setAttribute('data-layout', name.value);
    }
  };
  const changeSideBarStyle = (name) => {
    if (sidebarLayout.value === 'horizontal') {
      if (name.value === 'overlay') {
        alert('Sorry! Overlay is not possible in Horizontal layout.');
      } else {
        dispatch({ sideBarStyle: name });
        dispatch({ iconHover: name.value === 'icon-hover' ? '_i-hover' : '' });
        body.setAttribute('data-sidebar-style', name.value);
      }
    } else {
      dispatch({ sideBarStyle: name });
      dispatch({ iconHover: name.value === 'icon-hover' ? '_i-hover' : '' });
      body.setAttribute('data-sidebar-style', name.value);
    }
  };

  const changeHeaderPostion = (name) => {
    dispatch({ headerposition: name });
    body.setAttribute('data-header-position', name.value);
  };

  const openMenuToggle = () => {
    sideBarStyle.value === 'overly'
      ? dispatch({ menuToggle: true })
      : dispatch({ menuToggle: false });
  };

  const changeBackground = (name) => {
    body.setAttribute('data-theme-version', name.value);
    dispatch({ background: name });
  };

  const toggleTheme = useCallback(() => {
    const next = selectedTheme === 'light' ? 'dark' : 'light';
    dispatch({ selectedTheme: next });
    dispatch({ background: { value: next, label: next === 'dark' ? 'Dark' : 'Light' } });
    localStorage.setItem('selectedTheme', next);
    applyTheme(ACTIVE_THEME, next);
  }, [selectedTheme, body]);

  const changeContainerPosition = (name) => {
    dispatch({ containerPositionSize: name });
    body.setAttribute('data-container', name.value);
    name.value === 'boxed' &&
      changeSideBarStyle({ value: 'overlay', label: 'Overlay' });
  };

  const setDemoTheme = (theme, direction) => {
    let setAttr = {};

    let themeSettings = dezThemeSet[theme];

    body.setAttribute('data-typography', themeSettings.typography);

    setAttr.value = themeSettings.version;
    changeBackground(setAttr);

    setAttr.value = themeSettings.layout;
    changeSideBarLayout(setAttr);

    changePrimaryColor(themeSettings.primary);
    changeSecondaryColor(themeSettings.secondary);

    changeNavigationHader(themeSettings.navheaderBg);

    chnageHaderColor(themeSettings.headerBg);

    setAttr.value = themeSettings.sidebarStyle;
    changeSideBarStyle(setAttr);

    chnageSidebarColor(themeSettings.sidebarBg);

    setAttr.value = themeSettings.sidebarPosition;
    changeSideBarPostion(setAttr);

    setAttr.value = themeSettings.headerPosition;
    changeHeaderPostion(setAttr);

    setAttr.value = themeSettings.containerLayout;
    changeContainerPosition(setAttr);

    setAttr.value = direction;
    changeDirectionLayout(setAttr);
  };

  useEffect(() => {
    const body = document.querySelector('body');
    body.setAttribute('data-typography', 'poppins');
    const savedTheme = localStorage.getItem('selectedTheme') || 'light';
    dispatch({ selectedTheme: savedTheme });
    dispatch({ background: { value: savedTheme, label: savedTheme === 'dark' ? 'Dark' : 'Light' } });

    // Apply theme colors via CSS custom properties (replaces data-primary, data-secondary, etc.)
    applyTheme(ACTIVE_THEME, savedTheme);

    // Layout-related attributes (not managed by themeMap)
    body.setAttribute('data-layout', 'vertical');
    body.setAttribute('data-sidebar-style', 'overlay');
    body.setAttribute('data-sidebar-position', 'fixed');
    body.setAttribute('data-header-position', 'fixed');
    body.setAttribute('data-container', 'wide');
    body.setAttribute('direction', 'ltr');
    body.setAttribute('data-sidebar-style', 'full');
    let resizeWindow = debounce(() => {
      dispatch({ windowWidth: window.innerWidth });
      dispatch({ windowHeight: window.innerHeight });

      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        body.setAttribute('data-sidebar-style', 'mini');
      } else if (window.innerWidth <= 768) {
        body.setAttribute('data-sidebar-style', 'overlay');
      } else {
        body.setAttribute('data-sidebar-style', 'full');
      }
    });
    resizeWindow();
    window.addEventListener('resize', resizeWindow);
    return () => window.removeEventListener('resize', resizeWindow);
  }, []);

  const contextValue = useMemo(
    () => ({
      body,
      sideBarOption,
      layoutOption,
      backgroundOption,
      sidebarposition,
      headerPositions,
      containerPosition,
      directionPosition,
      fontFamily,
      primaryColor,
      secondaryColor,
      navigationHader,
      windowWidth,
      windowHeight,
      changePrimaryColor,
      changeSecondaryColor,
      changeNavigationHader,
      changeSideBarStyle,
      sideBarStyle,
      changeSideBarPostion,
      sidebarpositions,
      changeHeaderPostion,
      headerposition,
      changeSideBarLayout,
      sidebarLayout,
      changeDirectionLayout,
      changeContainerPosition,
      direction,
      colors,
      haderColor,
      chnageHaderColor,
      chnageSidebarColor,
      sidebarColor,
      iconHover,
      menuToggle,
      openMenuToggle,
      changeBackground,
      background,
      containerPositionSize,
      setDemoTheme,
      selectedTheme,
      toggleTheme
    }),
    [
      body,
      sideBarOption,
      layoutOption,
      backgroundOption,
      sidebarposition,
      headerPositions,
      containerPosition,
      directionPosition,
      fontFamily,
      primaryColor,
      secondaryColor,
      navigationHader,
      windowWidth,
      windowHeight,
      changePrimaryColor,
      changeSecondaryColor,
      changeNavigationHader,
      changeSideBarStyle,
      sideBarStyle,
      changeSideBarPostion,
      sidebarpositions,
      changeHeaderPostion,
      headerposition,
      changeSideBarLayout,
      sidebarLayout,
      changeDirectionLayout,
      changeContainerPosition,
      direction,
      colors,
      haderColor,
      chnageHaderColor,
      chnageSidebarColor,
      sidebarColor,
      iconHover,
      menuToggle,
      openMenuToggle,
      changeBackground,
      background,
      containerPositionSize,
      setDemoTheme,
      selectedTheme,
      toggleTheme
    ]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {props.children}
      <ToastContainer
        position="top-right"
        transition={Slide}
        autoClose={5000}
        limit={6}
        hideProgressBar={false}
        draggable={false}
        closeOnClick
        pauseOnHover
        theme={selectedTheme}
      />
    </ThemeContext.Provider>
  );
};

export default ThemeContextProvider;
