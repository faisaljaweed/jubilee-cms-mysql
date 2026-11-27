import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  VStack,
  FormErrorMessage,
  useToast,
  Spinner,
  Image,
  HStack,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { API_BASE_URL } from 'services/api';

const schema = yup.object({
  ratings: yup.number().required('Ratings are required').min(1).max(5),
  name: yup.string().required('Name is required'),
  testimonialText: yup.string().required('Testimonial text is required'),
});

const TestimonialForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [testimonial, setTestimonial] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });
  const profilePictureField = register('profilePicture');

  useEffect(() => {
    if (id) fetchTestimonial();
  }, [id]);

  const fetchTestimonial = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/testimonials/${id}`);
      reset(data.data);
      setTestimonial(data.data);
      setImagePreview(data.data.profilePicture);
    } catch {
      toast({ title: 'Failed to load testimonial', status: 'error' });
      navigate('/admin/testimonials');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('ratings', data.ratings);
    formData.append('name', data.name);
    formData.append('testimonialText', data.testimonialText);
    if (data.profilePicture?.[0])
      formData.append('profilePicture', data.profilePicture[0]);

    try {
      if (id) {
        await axios.put(`${API_BASE_URL}/testimonials/${id}`, formData);
        toast({ title: 'Testimonial updated', status: 'success' });
      } else {
        await axios.post(`${API_BASE_URL}/testimonials`, formData);
        toast({ title: 'Testimonial created', status: 'success' });
      }
      navigate('/admin/testimonials');
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Something went wrong',
        status: 'error',
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  if (loading) return <Spinner />;

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Heading mb={8} fontFamily="DM Sans">
        {id ? 'Edit' : 'Add'} Testimonial
      </Heading>
      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={6} align="stretch">
          <FormControl isInvalid={errors.ratings}>
            <FormLabel>Ratings</FormLabel>
            <Select {...register('ratings')}>
              <option value="">Select rating</option>
              <option value="1">1 Star</option>
              <option value="2">2 Stars</option>
              <option value="3">3 Stars</option>
              <option value="4">4 Stars</option>
              <option value="5">5 Stars</option>
            </Select>
            <FormErrorMessage>{errors.ratings?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.name}>
            <FormLabel>Name</FormLabel>
            <Input {...register('name')} />
            <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.testimonialText}>
            <FormLabel>Testimonial Text</FormLabel>
            <Textarea {...register('testimonialText')} rows={6} />
            <FormErrorMessage>
              {errors.testimonialText?.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl>
            <FormLabel>Profile Picture</FormLabel>
            <Input
              type="file"
              accept="image/*"
              {...profilePictureField}
              onChange={(event) => {
                profilePictureField.onChange(event);
                handleImageChange(event);
              }}
            />
            {imagePreview && (
              <Image
                src={imagePreview}
                mt={4}
                maxH="200px"
                borderRadius="full"
              />
            )}
          </FormControl>

          <HStack justify="flex-end">
            <Button
              onClick={() => navigate('/admin/testimonials')}
              variant="outline"
            >
              Cancel
            </Button>
            <Button type="submit" colorScheme="brand" isLoading={isSubmitting}>
              {id ? 'Update' : 'Create'} Testimonial
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
};

export default TestimonialForm;
