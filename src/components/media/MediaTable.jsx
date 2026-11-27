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
  HStack,
  Link,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon, ExternalLinkIcon } from '@chakra-ui/icons';

const countGroupItems = (groups = [], key) =>
  groups.reduce((total, group) => total + (group?.[key]?.length || 0), 0);

const MediaSummary = ({ item }) => {
  const videoCount = item.videoGroups?.length
    ? countGroupItems(item.videoGroups, 'youtubeLinks')
    : item.youtubeLinks?.length || 0;
  const audioCount = item.audioGroups?.length
    ? countGroupItems(item.audioGroups, 'audios')
    : item.audioUrl
      ? 1
      : 0;
  const groupedImageCount = item.imageGroups?.length
    ? countGroupItems(item.imageGroups, 'images')
    : 0;
  const flatImageCount = item.additionalImages?.length || 0;
  const pdfCount = (item.pdfUrl ? 1 : 0) + (item.additionalPdfs?.length || 0);

  const parts = [];
  if (videoCount) parts.push(`${videoCount} video${videoCount > 1 ? 's' : ''}`);
  if (audioCount) parts.push(`${audioCount} audio${audioCount > 1 ? 's' : ''}`);
  if (groupedImageCount || flatImageCount) {
    const imageCount = groupedImageCount + flatImageCount;
    parts.push(`${imageCount} image${imageCount > 1 ? 's' : ''}`);
  }
  if (pdfCount) parts.push(`${pdfCount} PDF${pdfCount > 1 ? 's' : ''}`);

  if (!parts.length) return <Text color="gray.500">—</Text>;

  return (
    <Flex direction="column" gap={1}>
      <Text fontSize="sm">{parts.join(' • ')}</Text>
      {item.pdfUrl && (
        <Link href={item.pdfUrl} isExternal color="blue.500" fontSize="sm">
          View PDF <ExternalLinkIcon mx="2px" />
        </Link>
      )}
    </Flex>
  );
};

const MediaTable = ({ data, onEdit, onDelete, loading }) => {
  return (
    <TableContainer mt={6} border="1px solid" borderColor="gray.200" borderRadius="lg">
      <Table variant="simple" colorScheme="gray">
        <Thead bg="gray.50">
          <Tr>
            <Th>Title</Th>
            <Th>Type</Th>
            <Th>Media</Th>
            <Th>Status</Th>
            <Th>Published</Th>
            <Th textAlign="right">Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {loading ? (
            <Tr>
              <Td colSpan={6} textAlign="center" py={8}>
                Loading...
              </Td>
            </Tr>
          ) : data.length === 0 ? (
            <Tr>
              <Td colSpan={6} textAlign="center" py={10}>
                <Text fontWeight="600">No items found</Text>
                <Text fontSize="sm" color="gray.500">
                  Create your first item to display it here.
                </Text>
              </Td>
            </Tr>
          ) : (
            data.map((item) => (
              <Tr key={item.id}>
                <Td maxW="320px">
                  <Text fontWeight="600" noOfLines={1}>
                    {item.title}
                  </Text>
                  {item.excerpt && (
                    <Text fontSize="sm" color="gray.500" noOfLines={1}>
                      {item.excerpt}
                    </Text>
                  )}
                </Td>
                <Td>
                  <Flex direction="column" gap={1}>
                    <Badge colorScheme="purple" w="fit-content">
                      {item.category || '—'}
                    </Badge>
                    {item.subCategory && (
                      <Badge colorScheme="blue" w="fit-content">
                        {item.subCategory}
                      </Badge>
                    )}
                  </Flex>
                </Td>
                <Td minW="180px">
                  <MediaSummary item={item} />
                </Td>
                <Td>
                  <Badge
                    colorScheme={
                      item.status === 'published' ? 'green' : 'orange'
                    }
                  >
                    {item.status || 'draft'}
                  </Badge>
                </Td>
                <Td>
                  {item.publishedAt
                    ? new Date(item.publishedAt).toLocaleDateString()
                    : '-'}
                </Td>
                <Td textAlign="right">
                  <HStack justify="flex-end" spacing={2}>
                    <Tooltip label="Edit" hasArrow>
                      <IconButton
                        icon={<EditIcon />}
                        size="sm"
                        onClick={() => onEdit(item.id)}
                        aria-label="Edit item"
                      />
                    </Tooltip>
                    <Tooltip label="Delete" hasArrow>
                      <IconButton
                        icon={<DeleteIcon />}
                        colorScheme="brand"
                        size="sm"
                        onClick={() => onDelete(item.id)}
                        aria-label="Delete item"
                      />
                    </Tooltip>
                  </HStack>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>
    </TableContainer>
  );
};

export default MediaTable;
