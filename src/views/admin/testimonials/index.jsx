import React, { useState, useEffect } from 'react';
import { Box, Heading, Button, Flex } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '@chakra-ui/react';
import TestimonialTable from 'components/media/TestimonialTable';
import DeleteModal from 'components/media/DeleteModal';
import { API_BASE_URL } from 'services/api';

export default function Testimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/testimonials`);
      setItems(data.data || []);
    } catch {
      toast({ title: 'Failed to load testimonials', status: 'error' });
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
        <Heading fontFamily="DM Sans">Testimonials</Heading>
        <Button
          colorScheme="brand"
          onClick={() => navigate('/admin/testimonials/create')}
        >
          Add New Testimonial
        </Button>
      </Flex>
      <TestimonialTable
        data={items}
        onEdit={(id) => navigate(`/admin/testimonials/edit/${id}`)}
        onDelete={handleDelete}
        loading={loading}
      />
      <DeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        id={deleteId}
        onSuccess={handleSuccess}
        onDelete={(id) =>
          axios.delete(`${API_BASE_URL}/testimonials/${id}`)
        }
      />
    </Box>
  );
}
