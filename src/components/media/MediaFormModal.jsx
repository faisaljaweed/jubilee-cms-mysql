import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { postApi } from 'services/api';

const MediaFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  initialData = {},
  category,
  subCategory,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: initialData,
  });
  const toast = useToast();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === 'youtubeLinks') {
          formData.append(key, JSON.stringify(data[key]));
        } else if (data[key] instanceof FileList) {
          for (let file of data[key]) formData.append(key, file);
        } else {
          formData.append(key, data[key]);
        }
      });
      formData.append('category', category);
      if (subCategory) formData.append('subCategory', subCategory);

     if (initialData?.id != null) {
       await postApi.update(initialData.id, formData);
       toast({ title: 'Updated successfully', status: 'success' });
     } else {
       await postApi.create(formData);
       toast({ title: 'Created successfully', status: 'success' });
     }
      onSuccess();
      reset();
      onClose();
    } catch (err) {
      toast({ title: 'Error', description: err.message, status: 'error' });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          {initialData?.id != null ? 'Edit' : 'Create'} Item
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack spacing={4}>
              <FormControl isInvalid={errors?.title}>
                <FormLabel>Title</FormLabel>
                <Input
                  {...register('title', { required: 'Title is required' })}
                />
              </FormControl>

              {/* Add more fields based on category */}
              {/* Example for rich content */}
              <FormControl>
                <FormLabel>Content (HTML)</FormLabel>
                <Textarea {...register('contentHtml')} rows={8} />
              </FormControl>

              {/* File uploads – example for cover */}
              <FormControl>
                <FormLabel>Cover Image</FormLabel>
                <Input
                  type="file"
                  {...register('coverImage')}
                  accept="image/*"
                />
              </FormControl>

              {/* YouTube links for interview/commercial */}
              {['interview', 'commercial'].includes(
                category || subCategory,
              ) && (
                <FormControl>
                  <FormLabel>YouTube Links (comma-separated)</FormLabel>
                  <Input
                    {...register('youtubeLinks')}
                    placeholder="https://youtube.com/..., https://..."
                  />
                </FormControl>
              )}

              {/* Add more conditional fields per category */}
            </VStack>
          </form>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button
            colorScheme="brand"
            isLoading={isSubmitting}
            onClick={handleSubmit(onSubmit)}
          >
            Save
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MediaFormModal;
