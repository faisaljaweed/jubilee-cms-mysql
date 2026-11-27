/* eslint-disable */
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
// chakra imports
import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Box,
  Flex,
  HStack,
  Text,
  useColorModeValue,
  Tooltip,
} from '@chakra-ui/react';

export function SidebarLinks(props) {
  let location = useLocation();
  let activeColor = useColorModeValue('gray.700', 'white');
  let inactiveColor = useColorModeValue(
    'secondaryGray.600',
    'secondaryGray.600',
  );
  let activeIcon = useColorModeValue('brand.500', 'white');
  let textColor = useColorModeValue('secondaryGray.500', 'white');
  let brandColor = useColorModeValue('brand.500', 'brand.400');

  const { routes } = props;

  const activeRoute = (routeName) => {
    return location.pathname.includes(routeName);
  };

  const createLinks = (routes) => {
    return routes.map((route, index) => {
      if (route.collapse) {
        const isActiveGroup = route.items?.some((item) =>
          activeRoute(item?.path?.toLowerCase() || ''),
        );
        return (
          <Accordion
            allowToggle
            key={index}
            defaultIndex={isActiveGroup ? [0] : []}
          >
            <AccordionItem border="none">
              <h2>
                <AccordionButton
                  py="8px" // Reduced vertical padding
                  px="8px" // Reduced horizontal padding
                  _hover={{ bg: 'gray.100' }}
                  _expanded={{ bg: 'gray.50' }}
                  borderRadius="md"
                >
                  <HStack
                  // spacing="12px"
                  // w="full"
                  // justify="space-between"
                  // border="1px solid red"
                  >
                    <HStack spacing="22px" flex="1" overflow="hidden">
                      {route.icon && (
                        <Box
                          color={isActiveGroup ? activeIcon : textColor}
                          minW="24px"
                        >
                          {route.icon}
                        </Box>
                      )}
                      <Tooltip label={route.name} placement="right" hasArrow>
                        <Text
                          noOfLines={1}
                          fontSize="sm" // Smaller font for group names
                          fontWeight={isActiveGroup ? 'semibold' : 'medium'}
                          color={isActiveGroup ? activeColor : inactiveColor}
                          flex="1"
                        >
                          {route.name}
                        </Text>
                      </Tooltip>
                    </HStack>
                    <AccordionIcon
                      color={isActiveGroup ? brandColor : textColor}
                    />
                  </HStack>
                </AccordionButton>
              </h2>
              <AccordionPanel pb={2} ps="12px">
                {createLinks(route.items)}
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        );
      } else if (route.category) {
        return (
          <Text
            fontSize="md"
            color={activeColor}
            fontWeight="bold"
            mx="auto"
            ps={{ sm: '10px', xl: '16px' }}
            pt="18px"
            pb="12px"
            key={index}
          >
            {route.name}
          </Text>
        );
      } else if (
        route.layout === '/admin' ||
        route.layout === '/auth' ||
        route.layout === '/rtl'
      ) {
        return (
          <NavLink key={index} to={route.layout + route.path}>
            <HStack
              spacing={activeRoute(route.path.toLowerCase()) ? '18px' : '22px'}
              py="6px"
              ps="10px"
              _hover={{ bg: 'gray.50' }}
              borderRadius="md"
            >
              {route.icon && (
                <Box
                  color={
                    activeRoute(route.path.toLowerCase())
                      ? activeIcon
                      : textColor
                  }
                  minW="24px"
                >
                  {route.icon}
                </Box>
              )}
              <Tooltip label={route.name} placement="right" hasArrow>
                <Text
                  noOfLines={1}
                  fontSize="sm"
                  color={
                    activeRoute(route.path.toLowerCase())
                      ? activeColor
                      : inactiveColor
                  }
                  fontWeight={
                    activeRoute(route.path.toLowerCase()) ? 'bold' : 'normal'
                  }
                  flex="1"
                >
                  {route.name}
                </Text>
              </Tooltip>
              <Box
                h="28px"
                w="4px"
                bg={
                  activeRoute(route.path.toLowerCase())
                    ? brandColor
                    : 'transparent'
                }
                borderRadius="5px"
              />
            </HStack>
          </NavLink>
        );
      }
      return null;
    });
  };

  return createLinks(routes);
}

export default SidebarLinks;
