import React from 'react';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { API_BASE_URL } from 'services/api';

const BannerDeleteModal = ({ isOpen, onClose, id, onSuccess }) => {
  const [deleting, setDeleting] = React.useState(false);
  const toast = useToast();

  const handleDelete = async () => {
    if (!id) return;

    setDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/banners/${id}`);
      toast({ title: 'Banner deleted successfully', status: 'success' });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast({
        title: 'Banner delete failed',
        description: err.response?.data?.message || 'Please try again.',
        status: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Confirm Delete</ModalHeader>
        <ModalBody>
          <Text>Are you sure? This action cannot be undone.</Text>
        </ModalBody>
        <ModalFooter>
          <Button mr={3} onClick={onClose} isDisabled={deleting}>
            Cancel
          </Button>
          <Button colorScheme="red" isLoading={deleting} onClick={handleDelete}>
            Delete
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default BannerDeleteModal;
