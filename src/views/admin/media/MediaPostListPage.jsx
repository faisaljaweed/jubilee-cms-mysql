import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Flex, Heading, Text, useDisclosure, useToast } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import MediaTable from 'components/media/MediaTable';
import DeleteModal from 'components/media/DeleteModal';
import { postApi } from 'services/api';

const MediaPostListPage = ({ title, addLabel, category, subCategory }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const navigate = useNavigate();
  const toast = useToast();

  const query = useMemo(() => {
    const params = { category };
    if (subCategory) params.subCategory = subCategory;
    return params;
  }, [category, subCategory]);

  const createUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (subCategory) params.set('subCategory', subCategory);
    return `/admin/media/post/create?${params.toString()}`;
  }, [category, subCategory]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await postApi.getAll(query);
      setItems(data.data || []);
    } catch (err) {
      toast({
        title: `Failed to load ${title}`,
        description: err.response?.data?.message || 'Please check the API connection.',
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subCategory]);

  const handleDelete = (id) => {
    setDeleteId(id);
    onOpen();
  };

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Flex justify="space-between" align="center" gap={4} mb={6} flexWrap="wrap">
        <Box>
          <Heading fontFamily="DM Sans">{title}</Heading>
          {subCategory && (
            <Text color="gray.500" fontSize="sm" mt={1}>
              category: {category}, subCategory: {subCategory}
            </Text>
          )}
        </Box>

        <Button colorScheme="brand" onClick={() => navigate(createUrl)}>
          {addLabel || `Add New ${title}`}
        </Button>
      </Flex>

      <MediaTable
        data={items}
        onEdit={(id) => navigate(`/admin/media/post/edit/${id}`)}
        onDelete={handleDelete}
        loading={loading}
      />

      <DeleteModal
        isOpen={isOpen}
        onClose={onClose}
        id={deleteId}
        onSuccess={fetchItems}
      />
    </Box>
  );
};

export default MediaPostListPage;
