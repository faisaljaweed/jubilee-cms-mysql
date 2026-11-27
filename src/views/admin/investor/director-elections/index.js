import React, { useState, useEffect } from 'react';
import { Box, Heading, Button, Flex } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '@chakra-ui/react';
import InvestorTable from 'components/media/InvestorTable';
import DeleteModal from 'components/media/DeleteModal';
import { API_BASE_URL } from 'services/api';

export default function DirectorElections() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(
        // 'http://localhost:5000/api/v1/posts?category=investor_relations&subCategory=director_elections',
        `${API_BASE_URL}/posts?category=investor_relations&subCategory=director_elections`,
      );
      setItems(data.data || []);
    } catch {
      toast({ title: 'Failed to load director elections', status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const handleSuccess = () => {
    fetchItems();
  };

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading fontFamily="DM Sans">Director Elections</Heading>
        <Button
          colorScheme="brand"
          onClick={() => navigate('/admin/investor/post/create')}
        >
          Add New Profile
        </Button>
      </Flex>
      <InvestorTable
        data={items}
        onEdit={(id) => navigate(`/admin/investor/post/edit/${id}`)}
        onDelete={handleDelete}
        loading={loading}
      />
      <DeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        id={deleteId}
        onSuccess={handleSuccess}
      />
    </Box>
  );
}
