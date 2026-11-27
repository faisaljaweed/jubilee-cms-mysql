import React from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Badge,
  IconButton,
  Tooltip,
  Text,
  Flex,
  Image,
  Link,
  Box,
  Skeleton,
  SkeletonText,
  HStack,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon, ExternalLinkIcon } from '@chakra-ui/icons';

const getBannerImages = (banner) => {
  // ✅ new schema
  if (Array.isArray(banner?.imageUrls) && banner.imageUrls.length > 0) {
    return banner.imageUrls;
  }
  // ✅ fallback for old schema
  if (banner?.imageUrl) return [banner.imageUrl];
  return [];
};

const formatCategory = (value) => {
  const labels = {
    about: 'About Us',
    investor_relations: 'Investor Relation',
    contact_us: 'Contact Us',
    branch_locator: 'Branch Locator',
    e_verify: 'E-Verify',
    privacy_policy: 'Privacy Policy',
    discount_card: 'Discount Card',
    personal_accident: 'Personal Accident',
    parentscare_plus: 'ParentsCare Plus',
    jubilee_opd_wallet: 'Jubilee OPD Wallet',
    family_healthcare: 'Family HealthCare',
    personal_healthcare: 'Personal HealthCare',
    lifestylecare: 'LifestyleCare',
    parentscare: 'ParentsCare',
    hercare: 'HerCare',
  };

  return (
    labels[value] ||
    String(value || '')
      .replaceAll('_', ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
};

const CategoryBadge = ({ banner }) => {
  const { category, subCategory, productType, productName } = banner;
  const map = {
    home: 'purple',
    product: 'blue',
    business: 'green',
  };
  const path = [subCategory, productType, productName].filter(Boolean);

  return (
    <Flex direction="column" align="flex-start" gap={1}>
      <Badge colorScheme={map[category] || 'gray'}>
        {formatCategory(category) || '—'}
      </Badge>
      {path.length > 0 && (
        <Text fontSize="xs" whiteSpace="nowrap">
          {path.map(formatCategory).join(' / ')}
        </Text>
      )}
    </Flex>
  );
};

const ImageCell = ({ banner }) => {
  const images = getBannerImages(banner);
  const maxThumbs = 3;

  if (!images.length) {
    return (
      <Text fontSize="sm" opacity={0.7}>
        No image
      </Text>
    );
  }

  const thumbs = images.slice(0, maxThumbs);
  const remaining = images.length - thumbs.length;

  return (
    <Tooltip
      label={`${images.length} image${images.length > 1 ? 's' : ''}`}
      hasArrow
    >
      <HStack spacing={2}>
        {thumbs.map((src, idx) => (
          <Image
            key={`${src}-${idx}`}
            src={src}
            alt={`banner-${idx}`}
            boxSize="56px"
            borderRadius="md"
            objectFit="cover"
            border="1px solid"
            borderColor="gray.200"
            fallback={<Skeleton boxSize="56px" borderRadius="md" />}
          />
        ))}

        {remaining > 0 && (
          <Box
            px={2}
            py={1}
            borderRadius="md"
            fontSize="sm"
            bg="gray.100"
            border="1px solid"
            borderColor="gray.200"
            whiteSpace="nowrap"
          >
            +{remaining}
          </Box>
        )}
      </HStack>
    </Tooltip>
  );
};

const ButtonCell = ({ banner }) => {
  if (!banner?.buttonText) return <Text opacity={0.7}>—</Text>;

  return (
    <Flex direction="column" gap={1} maxW="280px">
      <Text fontWeight="600" noOfLines={1}>
        {banner.buttonText}
      </Text>

      {banner?.buttonLink ? (
        <Link
          href={banner.buttonLink}
          isExternal
          fontSize="sm"
          color="blue.500"
          noOfLines={1}
        >
          {banner.buttonLink} <ExternalLinkIcon mx="2px" />
        </Link>
      ) : (
        <Text fontSize="sm" opacity={0.7}>
          No link
        </Text>
      )}
    </Flex>
  );
};

const BannerTable = ({ data, onEdit, onDelete, loading }) => {
  return (
    <TableContainer
      mt={6}
      borderRadius="lg"
      border="1px solid"
      borderColor="gray.200"
    >
      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            <Th>Category</Th>
            <Th>Title</Th>
            <Th>Subtitle</Th>
            <Th>Button</Th>
            <Th>Images</Th>
            <Th textAlign="right">Actions</Th>
          </Tr>
        </Thead>

        <Tbody>
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <Tr key={idx}>
                <Td>
                  <Skeleton h="18px" w="90px" />
                </Td>
                <Td>
                  <SkeletonText noOfLines={1} w="220px" />
                </Td>
                <Td>
                  <SkeletonText noOfLines={1} w="220px" />
                </Td>
                <Td>
                  <SkeletonText noOfLines={2} w="260px" />
                </Td>
                <Td>
                  <HStack>
                    <Skeleton boxSize="56px" borderRadius="md" />
                    <Skeleton boxSize="56px" borderRadius="md" />
                    <Skeleton boxSize="56px" borderRadius="md" />
                  </HStack>
                </Td>
                <Td textAlign="right">
                  <HStack justify="flex-end">
                    <Skeleton h="32px" w="32px" borderRadius="md" />
                    <Skeleton h="32px" w="32px" borderRadius="md" />
                  </HStack>
                </Td>
              </Tr>
            ))
          ) : data.length === 0 ? (
            <Tr>
              <Td colSpan={6} textAlign="center" py={10}>
                <Text fontWeight="600">No banners found</Text>
                <Text fontSize="sm" opacity={0.7}>
                  Create your first banner to display it here.
                </Text>
              </Td>
            </Tr>
          ) : (
            data.map((banner) => (
              <Tr key={banner.id}>
                <Td>
                  <CategoryBadge banner={banner} />
                </Td>

                <Td maxW="260px">
                  <Text fontWeight="600" noOfLines={1}>
                    {banner.title || '—'}
                  </Text>
                </Td>

                <Td maxW="260px">
                  <Text noOfLines={2} opacity={banner.subtitle ? 1 : 0.7}>
                    {banner.subtitle || '—'}
                  </Text>
                </Td>

                <Td>
                  <ButtonCell banner={banner} />
                </Td>

                <Td>
                  <ImageCell banner={banner} />
                </Td>

                <Td textAlign="right">
                  <Flex justify="flex-end" gap={2}>
                    <Tooltip label="Edit" hasArrow>
                      <IconButton
                        icon={<EditIcon />}
                        size="sm"
                        onClick={() => onEdit(banner.id)}
                        aria-label="Edit banner"
                      />
                    </Tooltip>

                    <Tooltip label="Delete" hasArrow>
                      <IconButton
                        icon={<DeleteIcon />}
                        colorScheme="brand"
                        size="sm"
                        onClick={() => onDelete(banner.id)}
                        aria-label="Delete banner"
                      />
                    </Tooltip>
                  </Flex>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>
    </TableContainer>
  );
};

export default BannerTable;
