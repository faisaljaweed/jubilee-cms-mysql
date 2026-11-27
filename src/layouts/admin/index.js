// Chakra imports
import { Portal, Box, useDisclosure } from '@chakra-ui/react';
import Footer from 'components/footer/FooterAdmin.js';
// Layout components
import Navbar from 'components/navbar/NavbarAdmin.js';
import Sidebar from 'components/sidebar/Sidebar.js';
import { SidebarContext } from 'contexts/SidebarContext';
import React, { useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import routes from 'routes.js';

// --------------------
// Helpers (outside component)
// --------------------
const isMapsRoute = (pathname) => pathname === '/admin/full-screen-maps';

const getBreadcrumbText = (routesArr, pathname) => {
  let breadcrumb = ['Dashboard'];

  const traverse = (rts, path = ['Dashboard']) => {
    for (const route of rts) {
      const newPath = route.name ? [...path, route.name] : path;

      if (route.collapse || route.category) {
        if (traverse(route.items || [], newPath)) return true; // STOP if found
        continue;
      }

      const fullPath = `${route.layout || ''}${route.path || ''}`.trim();
      if (fullPath && pathname.startsWith(fullPath)) {
        breadcrumb = newPath;
        return true;
      }
    }
    return false;
  };

  traverse(routesArr);

  return breadcrumb.join(' > ');
};

const getActiveNavbar = (routesArr, pathname) => {
  for (let i = 0; i < routesArr.length; i++) {
    const r = routesArr[i];

    if (r.collapse || r.category) {
      const nested = getActiveNavbar(r.items || [], pathname);
      if (nested !== false) return nested;
      continue;
    }

    const fullPath = `${r.layout || ''}${r.path || ''}`.trim();
    if (fullPath && pathname.startsWith(fullPath)) {
      return r.secondary;
    }
  }
  return false;
};

const getActiveNavbarText = (routesArr, pathname) => {
  for (let i = 0; i < routesArr.length; i++) {
    const r = routesArr[i];

    if (r.collapse || r.category) {
      const nested = getActiveNavbarText(r.items || [], pathname);
      if (nested !== false) return nested;
      continue;
    }

    const fullPath = `${r.layout || ''}${r.path || ''}`.trim();
    if (fullPath && pathname.startsWith(fullPath)) {
      return r.messageNavbar;
    }
  }
  return false;
};

const renderRoutes = (routesArr) => {
  return routesArr.map((route, key) => {
    if (route.layout === '/admin') {
      return (
        <Route path={`${route.path}`} element={route.component} key={key} />
      );
    }
    if (route.collapse || route.category) {
      return renderRoutes(route.items || []);
    }
    return null;
  });
};

// --------------------
// Component
// --------------------
export default function Dashboard(props) {
  const { ...rest } = props;

  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);
  const location = useLocation();
  const { onOpen } = useDisclosure();

  // Set direction once (optional)
  document.documentElement.dir = 'ltr';

  // Memoized values update instantly on route change
  const brandText = useMemo(() => {
    return getBreadcrumbText(routes, location.pathname);
  }, [location.pathname]);

  const secondary = useMemo(() => {
    return getActiveNavbar(routes, location.pathname);
  }, [location.pathname]);

  const message = useMemo(() => {
    return getActiveNavbarText(routes, location.pathname);
  }, [location.pathname]);

  const showContent = !isMapsRoute(location.pathname);

  return (
    <Box>
      <SidebarContext.Provider value={{ toggleSidebar, setToggleSidebar }}>
        <Sidebar routes={routes} display="none" {...rest} />

        <Box
          float="right"
          minHeight="100vh"
          height="100%"
          overflow="auto"
          position="relative"
          maxHeight="100%"
          w={{ base: '100%', xl: 'calc( 100% - 290px )' }}
          maxWidth={{ base: '100%', xl: 'calc( 100% - 290px )' }}
          transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
          transitionDuration=".2s, .2s, .35s"
          transitionProperty="top, bottom, width"
          transitionTimingFunction="linear, linear, ease"
        >
          <Portal>
            <Box>
              <Navbar
                onOpen={onOpen}
                logoText={'Jubilee CMS Dashboard'}
                brandText={brandText}
                secondary={secondary}
                message={message}
                fixed={fixed}
                {...rest}
              />
            </Box>
          </Portal>

          {showContent ? (
            <Box
              mx="auto"
              p={{ base: '20px', md: '30px' }}
              pe="20px"
              minH="100vh"
              pt={{ base: '90px', md: '110px' }}
            >
              <Routes>
                {renderRoutes(routes)}
                <Route
                  path="/"
                  element={<Navigate to="/admin/default" replace />}
                />
              </Routes>
            </Box>
          ) : null}

          <Box>
            <Footer />
          </Box>
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
