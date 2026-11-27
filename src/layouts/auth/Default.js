import React from 'react';
import { Box, Flex, Heading, Image, Text, useColorModeValue } from '@chakra-ui/react';
import jubileeLogo from 'assets/img/dashboards/jubileeLogo.png';

export default function DefaultAuth({ children }) {
  const background = useColorModeValue('white', 'navy.900');

  return (
    <Flex minH="100vh" bg={background}>
      <Flex
        as="main"
        w={{ base: '100%', lg: '55%' }}
        minH="100vh"
        align="center"
        justify="center"
        px={{ base: 6, md: 12, xl: 20 }}
        py={12}
      >
        {children}
      </Flex>

      <Flex
        as="aside"
        display={{ base: 'none', lg: 'flex' }}
        w="45%"
        minH="100vh"
        bgGradient="linear(to-br, brand.500, brand.800)"
        position="relative"
        overflow="hidden"
        align="center"
        justify="center"
        px={{ lg: 10, xl: 16 }}
      >
        <Box
          position="absolute"
          w="480px"
          h="480px"
          border="1px solid"
          borderColor="whiteAlpha.300"
          borderRadius="full"
          top="-190px"
          right="-220px"
        />
        <Box
          position="absolute"
          w="440px"
          h="440px"
          border="1px solid"
          borderColor="whiteAlpha.300"
          borderRadius="full"
          bottom="-220px"
          left="-200px"
        />

        <Box position="relative" zIndex={1} maxW="440px" w="100%">
          <Box bg="white" borderRadius="24px" p={{ lg: 8, xl: 10 }} mb={10} boxShadow="2xl">
            <Image
              src={jubileeLogo}
              alt="Jubilee General Insurance"
              w="100%"
              maxW="310px"
              mx="auto"
              objectFit="contain"
            />
          </Box>
          <Text color="whiteAlpha.800" fontSize="sm" fontWeight="bold" letterSpacing="0.16em" mb={4}>
            JUBILEE CMS
          </Text>
          <Heading color="white" fontSize={{ lg: '34px', xl: '42px' }} lineHeight="1.2" mb={5}>
            Your content workspace
          </Heading>
          <Text color="whiteAlpha.900" fontSize="lg" lineHeight="1.7">
            Manage website content, banners, media, and testimonials in one place.
          </Text>
        </Box>
      </Flex>
    </Flex>
  );
}
