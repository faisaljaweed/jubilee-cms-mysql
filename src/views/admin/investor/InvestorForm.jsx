import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Heading,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  HStack,
  FormErrorMessage,
  useToast,
  Spinner,
  Badge,
  Link,
  Image,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import { postApi } from 'services/api';

const schema = yup.object({
  subCategory: yup.string().required('Sub-category is required'),
  year: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' ? null : value,
    )
    .when('subCategory', {
      is: 'financial_reports',
      then: (schema) => schema.required('Year is required').integer().min(2000),
      otherwise: (schema) => schema.nullable(),
    }),
  title: yup.string().required('Title is required'),
  status: yup.string().oneOf(['draft', 'published']),
});

const InvestorForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      subCategory: searchParams.get('subCategory') || '',
      year: '',
      title: '',
      status: 'draft',
      videoLink: '',
      externalUrl: '',
    },
  });

  const subCategory = watch('subCategory');

  const fetchItem = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await postApi.getById(id);
      const post = data.data;
      reset({
        subCategory: post.subCategory || '',
        year: post.year || '',
        title: post.title,
        status: post.status || 'draft',
        videoLink: post.youtubeLinks?.[0] || '',
        externalUrl: post.externalUrl || '',
      });
      setItem(post);
    } catch {
      toast({ title: 'Failed to load item', status: 'error' });
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }, [id, navigate, reset, toast]);

  useEffect(() => {
    if (id) fetchItem();
  }, [fetchItem, id]);

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('category', 'investor_relations');
    formData.append('subCategory', data.subCategory);
    formData.append('title', data.title);
    if (data.year) formData.append('year', data.year);
    if (data.status) formData.append('status', data.status);

    const attachment = data.attachment?.[0];

    if (attachment?.type === 'application/pdf') {
      formData.append('pdf', attachment);
    } else if (attachment?.type?.startsWith('image/')) {
      formData.append('additionalImages', attachment);
    }

    if (data.subCategory === 'corporate_briefing') {
      formData.append('youtubeLinks', data.videoLink?.trim() || '');
    }

    if (data.subCategory === 'jubilee_stock_updates') {
      formData.append('externalUrl', data.externalUrl?.trim() || '');
    }

    try {
      if (id) {
        await postApi.update(id, formData);
        toast({ title: 'Updated successfully', status: 'success' });
      } else {
        await postApi.create(formData);
        toast({ title: 'Created successfully', status: 'success' });
      }
      navigate(-1);
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Something went wrong',
        status: 'error',
      });
    }
  };

  if (loading) return <Spinner />;

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Heading fontFamily="DM Sans" mb={8}>
        {id ? 'Edit' : 'Create'} Investor Item
      </Heading>
      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={6} align="stretch">
          <FormControl isInvalid={errors.subCategory}>
            <FormLabel>Sub-Category</FormLabel>
            <Select
              {...register('subCategory')}
              placeholder="Select sub-category"
            >
              <option value="investor_relations">Investor Relations</option>
              <option value="financial_reports">Financial Reports</option>
              <option value="six_years_financial_highlights">
                6 Years Financial Highlights
              </option>
              <option value="growth_at_a_glance">Growth at a Glance</option>
              <option value="jubilee_stock_updates">
                Jubilee Stock Updates
              </option>
              <option value="corporate_governance_documents">
                Corporate Governance Documents
              </option>
              <option value="general_meetings">General Meetings</option>
              <option value="pattern_of_shareholding">
                Pattern of Shareholding
              </option>
              <option value="corporate_briefing">Corporate Briefing</option>
              <option value="election_held_on_june_29_2026">
                Election Held on June 29, 2026
              </option>
            </Select>
            <FormErrorMessage>{errors.subCategory?.message}</FormErrorMessage>
          </FormControl>

          {subCategory === 'financial_reports' && (
            <FormControl isInvalid={errors.year}>
              <FormLabel>Year</FormLabel>
              <Input
                type="number"
                {...register('year')}
                placeholder="e.g., 2024"
              />
              <FormErrorMessage>{errors.year?.message}</FormErrorMessage>
            </FormControl>
          )}

          <FormControl isInvalid={errors.title}>
            <FormLabel>Title</FormLabel>
            <Input {...register('title')} />
            <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
          </FormControl>

          <FormControl>
            <FormLabel>Status</FormLabel>
            <Select {...register('status')}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </FormControl>

          {subCategory && (
            <FormControl>
              <FormLabel>PDF or Image</FormLabel>
              <Input
                type="file"
                accept=".pdf,application/pdf,image/*"
                {...register('attachment')}
              />
              {item?.pdfUrl && (
                <Badge colorScheme="blue" mt={2}>
                  <Link href={item.pdfUrl} isExternal>
                    Current PDF <ExternalLinkIcon mx="2px" />
                  </Link>
                </Badge>
              )}
              {item?.additionalImages?.[0]?.url && (
                <Image
                  src={item.additionalImages[0].url}
                  alt="Current attachment"
                  maxH="180px"
                  mt={3}
                  borderRadius="md"
                  objectFit="contain"
                />
              )}
              {subCategory === 'corporate_briefing' && (
                <Box mt={4}>
                  <FormLabel>Video Link</FormLabel>
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    {...register('videoLink')}
                  />
                </Box>
              )}
              {subCategory === 'jubilee_stock_updates' && (
                <Box mt={4}>
                  <FormLabel>URL</FormLabel>
                  <Input
                    type="url"
                    placeholder="https://example.com"
                    {...register('externalUrl')}
                  />
                </Box>
              )}
            </FormControl>
          )}

          <HStack justify="flex-end">
            <Button onClick={() => navigate(-1)} variant="outline">
              Cancel
            </Button>
            <Button type="submit" colorScheme="brand" isLoading={isSubmitting}>
              {id ? 'Update' : 'Create'}
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
};

export default InvestorForm;
