import React, { useEffect, useState } from 'react';
import { Box, Button, Flex, Heading, useToast } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import InvestorTable from 'components/media/InvestorTable';
import DeleteModal from 'components/media/DeleteModal';
import { postApi } from 'services/api';

const InvestorCategoryList = ({ title, subCategory }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const fetchItems = async () => {
    setLoading(true);

    try {
      const { data } = await postApi.getAll({
        category: 'investor_relations',
        subCategory,
      });

      setItems(data.data || []);
    } catch {
      toast({ title: `Failed to load ${title}`, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // The route component is recreated when its category changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subCategory]);

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading fontFamily="DM Sans">{title}</Heading>
        <Button
          colorScheme="brand"
          onClick={() =>
            navigate(
              `/admin/investor/post/create?subCategory=${subCategory}`,
            )
          }
        >
          Add New
        </Button>
      </Flex>

      <InvestorTable
        data={items}
        onEdit={(id) => navigate(`/admin/investor/post/edit/${id}`)}
        onDelete={setDeleteId}
        loading={loading}
      />

      <DeleteModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        id={deleteId}
        onSuccess={fetchItems}
      />
    </Box>
  );
};

export default InvestorCategoryList;
