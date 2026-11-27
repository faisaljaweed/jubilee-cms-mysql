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
  Icon,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';
import { MdStar } from 'react-icons/md';

const TestimonialTable = ({ data, onEdit, onDelete, loading }) => {
  return (
    <TableContainer mt={6}>
      <Table variant="striped" colorScheme="gray">
        <Thead>
          <Tr>
            <Th>Ratings</Th>
            <Th>Name</Th>
            <Th>Testimonial</Th>
            <Th>Profile Picture</Th>
            <Th>Created At</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {loading ? (
            <Tr>
              <Td colSpan={6} textAlign="center">
                Loading...
              </Td>
            </Tr>
          ) : data.length === 0 ? (
            <Tr>
              <Td colSpan={6} textAlign="center">
                No testimonials found
              </Td>
            </Tr>
          ) : (
            data.map((item) => (
              <Tr key={item.id}>
                <Td>
                  <Flex>
                    {[...Array(5)].map((_, i) => (
                      <Icon
                        key={i}
                        as={MdStar}
                        color={i < item.ratings ? 'yellow.400' : 'gray.300'}
                      />
                    ))}
                  </Flex>
                </Td>
                <Td>{item.name}</Td>
                <Td maxW="300px" isTruncated>
                  {item.testimonialText}
                </Td>
                <Td>
                  <Image
                    src={item.profilePicture}
                    maxH="80px"
                    borderRadius="full"
                  />
                </Td>
                <Td>{new Date(item.createdAt).toLocaleDateString()}</Td>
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

export default TestimonialTable;
