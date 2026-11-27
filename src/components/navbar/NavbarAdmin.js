// Chakra Imports
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  Flex,
  Link,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import AdminNavbarLinks from 'components/navbar/NavbarLinksAdmin';

export default function AdminNavbar(props) {
  const [scrolled, setScrolled] = useState(false);

  const { secondary, message, brandText } = props;

  const mainText = useColorModeValue('navy.700', 'white');
  const secondaryText = useColorModeValue('gray.600', 'gray.200');

  const navbarPosition = 'fixed';
  const navbarFilter = 'none';
  const navbarBackdrop = 'blur(20px)';
  const navbarShadow = 'none';
  const navbarBg = useColorModeValue(
    'rgba(244, 247, 254, 0.85)',
    'rgba(11,20,55,0.6)',
  );
  const navbarBorder = useColorModeValue(
    'rgba(226, 232, 240, 0.8)',
    'rgba(255,255,255,0.12)',
  );

  const changeNavbar = () => {
    setScrolled(window.scrollY > 1);
  };

  useEffect(() => {
    changeNavbar();
    window.addEventListener('scroll', changeNavbar);
    return () => window.removeEventListener('scroll', changeNavbar);
  }, []);

  const crumbs = (brandText || 'Dashboard').split(' > ');

  return (
    <Box
      position={navbarPosition}
      boxShadow={navbarShadow}
      bg={navbarBg}
      borderColor={navbarBorder}
      filter={navbarFilter}
      backdropFilter={navbarBackdrop}
      backgroundPosition="center"
      backgroundSize="cover"
      borderRadius="16px"
      borderWidth="1.5px"
      borderStyle="solid"
      transition="box-shadow 0.25s linear, background-color 0.25s linear, filter 0.25s linear, border 0.25s linear"
      display={secondary ? 'block' : 'flex'}
      alignItems={{ xl: 'center' }}
      justifyContent={{ xl: 'center' }}
      mx="auto"
      right={{ base: '12px', md: '30px', lg: '30px', xl: '30px' }}
      top={{ base: '12px', md: '16px', lg: '20px', xl: '20px' }}
      w={{
        base: 'calc(100vw - 6%)',
        md: 'calc(100vw - 8%)',
        lg: 'calc(100vw - 6%)',
        xl: 'calc(100vw - 350px)',
        '2xl': 'calc(100vw - 365px)',
      }}
      // ✅ spacing fixes (navbar breathing)
      px={{ base: '16px', md: '22px' }}
      py={{ base: '14px', md: '16px' }}
      minH={{ base: '86px', md: '92px' }}
    >
      <Flex
        w="100%"
        flexDirection={{ base: 'column', md: 'row' }}
        alignItems={{ md: 'center' }}
        gap={{ base: 3, md: 0 }}
      >
        <Box>
          {/* ✅ Breadcrumb spacing + separator */}
          <Breadcrumb
            separator={
              <BreadcrumbSeparator color={secondaryText} mx="8px">
                ›
              </BreadcrumbSeparator>
            }
            mb="6px"
            spacing="8px"
          >
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              const isDashboard = crumb === 'Dashboard';

              return (
                <BreadcrumbItem
                  key={`${crumb}-${index}`}
                  isCurrentPage={isLast}
                >
                  <BreadcrumbLink
                    href={isDashboard ? '/admin/default' : undefined}
                    color={isLast ? mainText : secondaryText}
                    fontWeight={isLast ? '700' : '500'}
                    fontSize="sm"
                    pointerEvents={
                      isLast ? 'none' : isDashboard ? 'auto' : 'none'
                    }
                    _hover={
                      isDashboard
                        ? { textDecoration: 'underline' }
                        : { textDecoration: 'none' }
                    }
                  >
                    {crumb}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              );
            })}
          </Breadcrumb>

          {/* ✅ Title spacing + size fix (34px was too big / tight) */}
          <Link
            color={mainText}
            href="#"
            bg="inherit"
            borderRadius="inherit"
            fontWeight="800"
            fontSize={{ base: '22px', md: '26px' }}
            lineHeight="1.15"
            letterSpacing="-0.3px"
            _hover={{ color: mainText }}
            _active={{
              bg: 'inherit',
              transform: 'none',
              borderColor: 'transparent',
            }}
            _focus={{ boxShadow: 'none' }}
          >
            {crumbs[crumbs.length - 1] || brandText}
          </Link>
        </Box>

        <Box
          ms="auto"
          w={{ base: '100%', md: 'unset' }}
          pt={{ base: 2, md: 0 }}
        >
          <AdminNavbarLinks
            onOpen={props.onOpen}
            logoText={props.logoText}
            secondary={props.secondary}
            fixed={props.fixed}
            scrolled={scrolled}
          />
        </Box>
      </Flex>

      {secondary ? (
        <Text mt="10px" color="white">
          {message}
        </Text>
      ) : null}
    </Box>
  );
}

AdminNavbar.propTypes = {
  brandText: PropTypes.string,
  variant: PropTypes.string,
  secondary: PropTypes.bool,
  fixed: PropTypes.bool,
  onOpen: PropTypes.func,
};
