import React from 'react';
import { Box, Text } from '@chakra-ui/react';

export default function Test() {
  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} p={8} bg="white">
      <Text color="green" fontSize="6xl">
        Test Page Works! If you see this, imports/rendering is fine.
      </Text>
    </Box>
  );
}
