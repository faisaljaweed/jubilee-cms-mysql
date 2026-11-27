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
  Link,
  Wrap,
  WrapItem,
  Image,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon, ExternalLinkIcon } from '@chakra-ui/icons';

const InvestorTable = ({ data, onEdit, onDelete, loading }) => {
  return (
    <TableContainer mt={6}>
      <Table variant="striped" colorScheme="gray">
        <Thead>
          <Tr>
            <Th>Title</Th>
            <Th>Files</Th>
            <Th>Status</Th>
            <Th>Published</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {loading ? (
            <Tr>
              <Td colSpan={5} textAlign="center">
                Loading...
              </Td>
            </Tr>
          ) : data.length === 0 ? (
            <Tr>
              <Td colSpan={5} textAlign="center">
                No items found
              </Td>
            </Tr>
          ) : (
            data.map((item) => (
              <Tr key={item.id}>
                <Td maxW="300px" isTruncated>
                  {item.title}
                </Td>
                <Td>
                  {item.pdfUrl && (
                    <Link href={item.pdfUrl} isExternal color="blue.500">
                      PDF <ExternalLinkIcon mx="2px" />
                    </Link>
                  )}
                  {item.youtubeLinks?.[0] && (
                    <Link
                      href={item.youtubeLinks[0]}
                      isExternal
                      color="blue.500"
                      display="block"
                    >
                      Video <ExternalLinkIcon mx="2px" />
                    </Link>
                  )}
                  {item.externalUrl && (
                    <Link
                      href={item.externalUrl}
                      isExternal
                      color="blue.500"
                      display="block"
                    >
                      Open Link <ExternalLinkIcon mx="2px" />
                    </Link>
                  )}
                  {item.additionalPdfs?.length > 0 && (
                    <Text fontSize="sm">{item.additionalPdfs.length} PDFs</Text>
                  )}
                  {item.additionalImages?.length > 0 && (
                    <Wrap>
                      {item.additionalImages.slice(0, 3).map((img, i) => (
                        <WrapItem key={i}>
                          <Image src={img.url} maxH="60px" objectFit="cover" />
                        </WrapItem>
                      ))}
                      {item.additionalImages.length > 3 && (
                        <Text fontSize="sm">
                          +{item.additionalImages.length - 3}
                        </Text>
                      )}
                    </Wrap>
                  )}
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
                <Td>
                  <Flex gap={2}>
                    <Tooltip label="Edit">
                      <IconButton
                        icon={<EditIcon />}
                        size="sm"
                        onClick={() => onEdit(item.id)}
                      />
                    </Tooltip>
                    <Tooltip label="Delete">
                      <IconButton
                        icon={<DeleteIcon />}
                        colorScheme="brand"
                        size="sm"
                        onClick={() => onDelete(item.id)}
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

export default InvestorTable;
