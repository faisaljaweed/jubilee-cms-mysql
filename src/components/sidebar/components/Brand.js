import React from 'react';

// Chakra imports
import { Flex, Image, useColorModeValue } from '@chakra-ui/react';

// Custom components
// import { HorizonLogo } from 'components/icons/Icons';
// import { HSeparator } from 'components/separator/Separator';
import jubileeLogo from 'assets/img/dashboards/jubileeLogo.png';

export function SidebarBrand() {
  //   Chakra color mode
  // let logoColor = useColorModeValue('navy.700', 'white');

  return (
    <Flex align="center" direction="column" mb="10">
      {/* <HorizonLogo h="26px" w="175px" my="32px" color={logoColor} />
      <HSeparator mb="20px" /> */}
      <Image src={jubileeLogo} w={'150px'} objectFit={'contain'} />
    </Flex>
  );
}

export default SidebarBrand;
