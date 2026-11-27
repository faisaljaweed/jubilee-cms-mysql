import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  FormErrorMessage,
  useToast,
  Spinner,
  Image,
  HStack,
  SimpleGrid,
  Text,
  Divider,
  Switch,
  IconButton,
  Stack,
  NumberInput,
  NumberInputField,
} from '@chakra-ui/react';
import {
  AddIcon,
  DeleteIcon,
  ChevronUpIcon,
  ChevronDownIcon,
} from '@chakra-ui/icons';
import { useForm, useFieldArray } from 'react-hook-form';
import axios from 'axios';
import { API_BASE_URL } from 'services/api';

// ✅ Allow absolute links OR relative routes (e.g. /products)
const isValidLink = (value) => {
  if (!value) return true;
  const v = String(value).trim();
  if (!v) return true;
  if (v.startsWith('/')) return true;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

const categories = [
  { value: 'home', label: 'Home' },
  { value: 'about', label: 'About Us' },
  { value: 'awards', label: 'Awards' },
  { value: 'investor_relations', label: 'Investor Relation' },
  { value: 'careers', label: 'Careers' },
  { value: 'contact_us', label: 'Contact Us' },
  { value: 'sustainability', label: 'Sustainability' },
  { value: 'branch_locator', label: 'Branch Locator' },
  { value: 'resource', label: 'Resource' },
  { value: 'claims', label: 'Claims' },
  { value: 'takaful', label: 'Takaful' },
  { value: 'e_verify', label: 'E-Verify' },
  { value: 'business', label: 'Business' },
  { value: 'privacy_policy', label: 'Privacy Policy' },
  { value: 'disclaimer', label: 'Disclaimer' },
  { value: 'discount_card', label: 'Discount Card' },
  { value: 'product', label: 'Product' },
];

const productLines = [
  { value: 'conventional', label: 'Conventional' },
  { value: 'takaful', label: 'Takaful' },
];

const productTypes = [
  { value: 'motor', label: 'Motor' },
  { value: 'health', label: 'Health' },
  { value: 'travel', label: 'Travel' },
  { value: 'personal_accident', label: 'Personal Accident' },
  { value: 'home', label: 'Home' },
];

const healthProducts = [
  { value: 'parentscare_plus', label: 'ParentsCare Plus' },
  { value: 'jubilee_opd_wallet', label: 'Jubilee OPD Wallet' },
  { value: 'family_healthcare', label: 'Family HealthCare' },
  { value: 'personal_healthcare', label: 'Personal HealthCare' },
  { value: 'lifestylecare', label: 'LifestyleCare' },
  { value: 'parentscare', label: 'ParentsCare' },
  { value: 'hercare', label: 'HerCare' },
];

const getHierarchyError = ({
  category,
  subCategory,
  productType,
  productName,
}) => {
  if (
    ['discount_card', 'product'].includes(category) &&
    !subCategory
  ) {
    return 'Please select Conventional or Takaful';
  }

  if (category === 'product' && !productType) {
    return 'Please select a product type';
  }

  if (category === 'product' && productType === 'health' && !productName) {
    return 'Please select a health product';
  }

  return null;
};

const defaultSlide = (order = 0) => ({
  title: '',
  subtitle: '',
  buttonText: '',
  buttonLink: '',
  order,
  isActive: true,
  image: null, // File
});

const BannerForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const navigate = useNavigate();
  const toast = useToast();

  const apiBase = useMemo(() => `${API_BASE_URL}/banners`, []);

  const [loading, setLoading] = useState(false);

  // Edit mode: existing + preview
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [editPreviewUrl, setEditPreviewUrl] = useState('');

  // Create mode: per-slide previews (keyed by field.id)
  const [slidePreviews, setSlidePreviews] = useState({}); // { [fieldId]: objectUrl }

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: isEdit
      ? {
          category: 'home',
          subCategory: '',
          productType: '',
          productName: '',
          title: '',
          subtitle: '',
          buttonText: '',
          buttonLink: '',
          order: 0,
          isActive: true,
          image: null,
        }
      : {
          category: 'home',
          subCategory: '',
          productType: '',
          productName: '',
          slides: [defaultSlide(0)],
        },
    mode: 'onBlur',
  });

  // Watch category to conditionally show subCategory
  const watchedCategory = watch('category');
  const watchedSubCategory = watch('subCategory');
  const watchedProductType = watch('productType');

  // Field array for create mode
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'slides',
  });

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      Object.values(slidePreviews).forEach((url) => URL.revokeObjectURL(url));
      if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If edit, fetch single slide
  useEffect(() => {
    if (!isEdit) return;
    fetchBanner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Keep child selections consistent when a parent selection changes.
  useEffect(() => {
    const validSubCategories = ['discount_card', 'product'].includes(
      watchedCategory,
    )
      ? ['conventional', 'takaful']
      : [];

    if (
      watchedSubCategory &&
      !validSubCategories.includes(watchedSubCategory)
    ) {
      setValue('subCategory', '');
    }
    if (watchedCategory !== 'product') {
      setValue('productType', '');
      setValue('productName', '');
    }
  }, [watchedCategory, watchedSubCategory, setValue]);

  useEffect(() => {
    if (
      watchedCategory !== 'product' ||
      !['conventional', 'takaful'].includes(watchedSubCategory)
    ) {
      setValue('productType', '');
      setValue('productName', '');
    }
  }, [watchedCategory, watchedSubCategory, setValue]);

  useEffect(() => {
    if (watchedProductType !== 'health') {
      setValue('productName', '');
    }
  }, [watchedProductType, setValue]);

  const fetchBanner = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${apiBase}/${id}`);
      const banner = data?.data;

      reset({
        category: banner?.category || 'home',
        subCategory: banner?.subCategory || '',
        productType: banner?.productType || '',
        productName: banner?.productName || '',
        title: banner?.title || '',
        subtitle: banner?.subtitle || '',
        buttonText: banner?.buttonText || '',
        buttonLink: banner?.buttonLink || '',
        order: banner?.order ?? 0,
        isActive: banner?.isActive ?? true,
        image: null,
      });

      setExistingImageUrl(banner?.imageUrl || '');
      setEditPreviewUrl('');
    } catch (err) {
      toast({ title: 'Failed to load banner', status: 'error' });
      navigate('/admin/banners');
    } finally {
      setLoading(false);
    }
  };

  // ---- Create mode helpers ----
  const setSlideImage = (index, fieldId, file) => {
    setValue(`slides.${index}.image`, file);

    // update preview
    setSlidePreviews((prev) => {
      // revoke old preview if exists
      if (prev[fieldId]) URL.revokeObjectURL(prev[fieldId]);

      if (!file) {
        const { [fieldId]: _, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [fieldId]: URL.createObjectURL(file),
      };
    });
  };

  const removeSlide = (index, fieldId) => {
    setSlidePreviews((prev) => {
      if (prev[fieldId]) URL.revokeObjectURL(prev[fieldId]);
      const { [fieldId]: _, ...rest } = prev;
      return rest;
    });
    remove(index);
  };

  // ---- Edit mode helpers ----
  const handleEditImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setValue('image', file);

    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const onSubmit = async (values) => {
    try {
      const hierarchyError = getHierarchyError(values);

      if (hierarchyError) {
        toast({ title: hierarchyError, status: 'error' });
        return;
      }

      if (isEdit) {
        // ✅ EDIT ONE SLIDE
        if (!values.title?.trim()) {
          toast({ title: 'Title is required', status: 'error' });
          return;
        }

        if (!isValidLink(values.buttonLink)) {
          toast({
            title: 'Invalid Button Link',
            description:
              'Use a full URL (https://...) or a relative path (/products).',
            status: 'error',
          });
          return;
        }

        const formData = new FormData();
        formData.append('category', values.category);
        formData.append('subCategory', values.subCategory || '');
        formData.append('productType', values.productType || '');
        formData.append('productName', values.productName || '');
        formData.append('title', values.title.trim());
        formData.append('subtitle', values.subtitle?.trim() || '');
        formData.append('buttonText', values.buttonText?.trim() || '');
        formData.append('buttonLink', values.buttonLink?.trim() || '');
        formData.append('order', String(values.order ?? 0));
        formData.append('isActive', String(values.isActive ?? true));

        // backend expects field name "images" (array), even if single
        if (values.image) formData.append('images', values.image);

        await axios.put(`${apiBase}/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        toast({ title: 'Slide updated', status: 'success' });
        navigate('/admin/banners');
        return;
      }

      // ✅ CREATE MANY SLIDES
      const category = values.category;
      const subCategory = values.subCategory;

      const slides = values.slides || [];
      if (!slides.length) {
        toast({ title: 'Add at least one slide', status: 'error' });
        return;
      }

      // Validate slides
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        if (!s?.title?.trim()) {
          toast({
            title: `Title is required (Slide ${i + 1})`,
            status: 'error',
          });
          return;
        }
        if (!s?.image) {
          toast({
            title: `Image is required (Slide ${i + 1})`,
            status: 'error',
          });
          return;
        }
        if (!isValidLink(s.buttonLink)) {
          toast({
            title: `Invalid Button Link (Slide ${i + 1})`,
            description: 'Use https://... or /relative-path',
            status: 'error',
          });
          return;
        }
      }

      const formData = new FormData();
      formData.append('category', category);
      formData.append('subCategory', subCategory || '');
      formData.append('productType', values.productType || '');
      formData.append('productName', values.productName || '');

      slides.forEach((s, idx) => {
        formData.append('title', s.title.trim());
        formData.append('subtitle', s.subtitle?.trim?.() || '');
        formData.append('buttonText', s.buttonText?.trim?.() || '');
        formData.append('buttonLink', s.buttonLink?.trim?.() || '');
        formData.append('order', String(s.order ?? idx));
        formData.append('isActive', String(s.isActive ?? true));
        formData.append('images', s.image); // ✅ multiple files with same key
      });

      await axios.post(apiBase, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast({ title: 'Slides created', status: 'success' });
      navigate('/admin/banners');
    } catch (err) {
      toast({
        title: 'Error',
        description: err?.response?.data?.message || 'Something went wrong',
        status: 'error',
      });
    }
  };

  if (loading) return <Spinner />;

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <HStack
        justify="space-between"
        align="center"
        mb={6}
        flexWrap="wrap"
        gap={3}
      >
        <Heading fontFamily="DM Sans">
          {isEdit ? 'Edit Slide' : 'Create Banner Slider'}
        </Heading>
        <Button variant="outline" onClick={() => navigate('/admin/banners')}>
          Back to List
        </Button>
      </HStack>

      <Box bg="white" borderRadius="xl" p={{ base: 4, md: 6 }} boxShadow="sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={6} align="stretch">
            {/* ✅ Category (common) */}
            <FormControl isInvalid={!!errors.category}>
              <FormLabel>Category</FormLabel>
              <Select {...register('category')}>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
              <FormErrorMessage>{errors.category?.message}</FormErrorMessage>
            </FormControl>

            {['discount_card', 'product'].includes(watchedCategory) && (
              <FormControl isInvalid={!!errors.subCategory}>
                <FormLabel>Sub Category</FormLabel>
                <Select
                  {...register('subCategory', {
                    validate: (value) =>
                      !['discount_card', 'product'].includes(
                        watchedCategory,
                      ) ||
                      Boolean(value) ||
                      'Conventional or Takaful is required',
                  })}
                >
                  <option value="" disabled>
                    Select sub category
                  </option>
                  {productLines.map((sc) => (
                    <option key={sc.value} value={sc.value}>
                      {sc.label}
                    </option>
                  ))}
                </Select>
                <FormErrorMessage>
                  {errors.subCategory?.message}
                </FormErrorMessage>
              </FormControl>
            )}

            {watchedCategory === 'product' && watchedSubCategory && (
              <FormControl isInvalid={!!errors.productType}>
                <FormLabel>Product Type</FormLabel>
                <Select
                  {...register('productType', {
                    validate: (value) =>
                      watchedCategory !== 'product' ||
                      Boolean(value) ||
                      'Product type is required',
                  })}
                >
                  <option value="" disabled>
                    Select product type
                  </option>
                  {productTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>
                <FormErrorMessage>
                  {errors.productType?.message}
                </FormErrorMessage>
              </FormControl>
            )}

            {watchedCategory === 'product' &&
              watchedSubCategory &&
              watchedProductType === 'health' && (
                <FormControl isInvalid={!!errors.productName}>
                  <FormLabel>Health Product</FormLabel>
                  <Select
                    {...register('productName', {
                      validate: (value) =>
                        watchedProductType !== 'health' ||
                        Boolean(value) ||
                        'Health product is required',
                    })}
                  >
                    <option value="" disabled>
                      Select health product
                    </option>
                    {healthProducts.map((product) => (
                      <option key={product.value} value={product.value}>
                        {product.label}
                      </option>
                    ))}
                  </Select>
                  <FormErrorMessage>
                    {errors.productName?.message}
                  </FormErrorMessage>
                </FormControl>
              )}

            <Divider />

            {/* =============== EDIT MODE (single slide) =============== */}
            {isEdit ? (
              <VStack spacing={5} align="stretch">
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                  <FormControl isInvalid={!!errors.title}>
                    <FormLabel>Title</FormLabel>
                    <Input {...register('title')} />
                    <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Order</FormLabel>
                    <NumberInput min={0}>
                      <NumberInputField {...register('order')} />
                    </NumberInput>
                  </FormControl>
                </SimpleGrid>

                <FormControl>
                  <FormLabel>Subtitle</FormLabel>
                  <Input {...register('subtitle')} />
                </FormControl>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                  <FormControl>
                    <FormLabel>Button Text</FormLabel>
                    <Input {...register('buttonText')} />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Button Link</FormLabel>
                    <Input
                      {...register('buttonLink')}
                      placeholder="https://... or /products"
                    />
                  </FormControl>
                </SimpleGrid>

                <FormControl display="flex" alignItems="center" gap={3}>
                  <Switch {...register('isActive')} defaultChecked />
                  <Text fontSize="sm">Active</Text>
                </FormControl>

                <FormControl>
                  <FormLabel>Slide Image</FormLabel>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleEditImageChange}
                  />

                  <Text mt={2} fontSize="sm" opacity={0.8}>
                    Current / Selected Preview
                  </Text>

                  <Image
                    mt={2}
                    src={editPreviewUrl || existingImageUrl}
                    fallbackSrc="https://via.placeholder.com/1200x400?text=No+Image"
                    maxH="240px"
                    w="100%"
                    objectFit="cover"
                    borderRadius="lg"
                  />
                </FormControl>
              </VStack>
            ) : (
              // =============== CREATE MODE (multiple slides) ===============
              <VStack spacing={6} align="stretch">
                <HStack
                  justify="space-between"
                  align="center"
                  flexWrap="wrap"
                  gap={3}
                >
                  <Box>
                    <Text fontWeight="semibold">Slides</Text>
                  </Box>

                  <Button
                    leftIcon={<AddIcon />}
                    onClick={() => append(defaultSlide(fields.length))}
                    colorScheme="brand"
                    variant="solid"
                  >
                    Add Slide
                  </Button>
                </HStack>

                <VStack spacing={5} align="stretch">
                  {fields.map((field, index) => {
                    const preview = slidePreviews[field.id];
                    return (
                      <Box
                        key={field.id}
                        border="1px solid"
                        borderColor="gray.200"
                        borderRadius="xl"
                        p={{ base: 4, md: 5 }}
                        bg="gray.50"
                      >
                        <HStack justify="space-between" align="start" mb={4}>
                          <Box>
                            <Text fontWeight="bold">Slide {index + 1}</Text>
                          </Box>

                          <HStack>
                            <IconButton
                              aria-label="Move up"
                              icon={<ChevronUpIcon />}
                              size="sm"
                              variant="outline"
                              isDisabled={index === 0}
                              onClick={() => move(index, index - 1)}
                            />
                            <IconButton
                              aria-label="Move down"
                              icon={<ChevronDownIcon />}
                              size="sm"
                              variant="outline"
                              isDisabled={index === fields.length - 1}
                              onClick={() => move(index, index + 1)}
                            />
                            <IconButton
                              aria-label="Remove slide"
                              icon={<DeleteIcon />}
                              size="sm"
                              colorScheme="red"
                              variant="outline"
                              onClick={() => removeSlide(index, field.id)}
                              isDisabled={fields.length === 1}
                            />
                          </HStack>
                        </HStack>

                        <Stack spacing={4}>
                          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                            <FormControl>
                              <FormLabel>Title</FormLabel>
                              <Input
                                {...register(`slides.${index}.title`)}
                                placeholder="e.g. Big Winter Sale"
                              />
                            </FormControl>

                            <FormControl>
                              <FormLabel>Order</FormLabel>
                              <NumberInput min={0}>
                                <NumberInputField
                                  {...register(`slides.${index}.order`)}
                                />
                              </NumberInput>
                            </FormControl>
                          </SimpleGrid>

                          <FormControl>
                            <FormLabel>Subtitle</FormLabel>
                            <Input
                              {...register(`slides.${index}.subtitle`)}
                              placeholder="Short supporting line..."
                            />
                          </FormControl>

                          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                            <FormControl>
                              <FormLabel>Button Text</FormLabel>
                              <Input
                                {...register(`slides.${index}.buttonText`)}
                                placeholder="Shop Now"
                              />
                            </FormControl>

                            <FormControl>
                              <FormLabel>Button Link</FormLabel>
                              <Input
                                {...register(`slides.${index}.buttonLink`)}
                                placeholder="https://... or /products"
                              />
                            </FormControl>
                          </SimpleGrid>

                          <FormControl
                            display="flex"
                            alignItems="center"
                            gap={3}
                          >
                            <Switch
                              {...register(`slides.${index}.isActive`)}
                              defaultChecked
                            />
                            <Text fontSize="sm">Active</Text>
                          </FormControl>

                          <FormControl>
                            <FormLabel>Image</FormLabel>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                setSlideImage(
                                  index,
                                  field.id,
                                  e.target.files?.[0] || null,
                                )
                              }
                            />

                            <Text mt={2} fontSize="sm" opacity={0.8}>
                              Preview
                            </Text>

                            <Image
                              mt={2}
                              src={preview}
                              fallbackSrc="https://via.placeholder.com/1200x400?text=Select+Image"
                              maxH="240px"
                              w="100%"
                              objectFit="cover"
                              borderRadius="lg"
                            />
                          </FormControl>
                        </Stack>
                      </Box>
                    );
                  })}
                </VStack>
              </VStack>
            )}

            <Divider />

            <HStack justify="flex-end">
              <Button
                onClick={() => navigate('/admin/banners')}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                colorScheme="brand"
                isLoading={isSubmitting}
              >
                {isEdit ? 'Update Slide' : 'Create Slides'}
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </Box>
  );
};

export default BannerForm;
