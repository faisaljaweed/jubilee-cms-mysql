import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Heading,
  Button,
  Flex,
  Spinner,
  useToast,
  Input,
  Select,
  HStack,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BannerTable from 'components/media/BannerTable';
import BannerDeleteModal from './BannerDeleteModal';
import { API_BASE_URL } from 'services/api';

export default function Banners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  const navigate = useNavigate();
  const toast = useToast();

  const apiBase = useMemo(() => `${API_BASE_URL}/banners`, []);

  const fetchBanners = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (search?.trim()) params.search = search.trim();
      // optionally default sort:
      // params.sort = 'order';

      const { data } = await axios.get(apiBase, { params });

      const list = data?.data || [];

      // ✅ normalize for BannerTable compatibility (old vs new)
      const normalized = list.map((b) => ({
        ...b,
        id: b.id ?? b.id,
        imageUrls:
          Array.isArray(b?.imageUrls) && b.imageUrls.length > 0
            ? b.imageUrls
            : b?.imageUrl
              ? [b.imageUrl]
              : [],
      }));

      setBanners(normalized);
    } catch (err) {
      toast({
        title: 'Failed to load banners',
        description: err?.response?.data?.message || 'Something went wrong',
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [apiBase, category, search, toast]);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleDelete = (id) => setDeleteId(id);

  const handleSuccess = () => {
    setDeleteId(null);
    fetchBanners();
  };

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Flex
        justify="space-between"
        align="center"
        mb={6}
        gap={4}
        flexWrap="wrap"
      >
        <Heading fontFamily="DM Sans">Banner Slides</Heading>

        <HStack spacing={3}>
          <Button variant="outline" onClick={fetchBanners} isDisabled={loading}>
            {loading ? <Spinner size="sm" /> : 'Refresh'}
          </Button>

          <Button
            colorScheme="brand"
            onClick={() => navigate('/admin/banners/create')}
          >
            Add Slides
          </Button>
        </HStack>
      </Flex>

      {/* Filters */}
      <Flex mb={5} gap={3} flexWrap="wrap">
        <Select
          maxW="220px"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="All Categories"
          bg="white"
        >
          <option value="home">Home</option>
          <option value="about">About Us</option>
          <option value="awards">Awards</option>
          <option value="investor_relations">Investor Relation</option>
          <option value="careers">Careers</option>
          <option value="contact_us">Contact Us</option>
          <option value="sustainability">Sustainability</option>
          <option value="branch_locator">Branch Locator</option>
          <option value="resource">Resource</option>
          <option value="claims">Claims</option>
          <option value="takaful">Takaful</option>
          <option value="e_verify">E-Verify</option>
          <option value="business">Business</option>
          <option value="privacy_policy">Privacy Policy</option>
          <option value="disclaimer">Disclaimer</option>
          <option value="discount_card">Discount Card</option>
          <option value="product">Product</option>
        </Select>

        <Input
          maxW="360px"
          placeholder="Search by title/subtitle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          bg="white"
        />
      </Flex>

      <BannerTable
        data={banners}
        onEdit={(id) => navigate(`/admin/banners/edit/${id}`)}
        onDelete={handleDelete}
        loading={loading}
      />

      <BannerDeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        id={deleteId}
        onSuccess={handleSuccess}
      />
    </Box>
  );
}
