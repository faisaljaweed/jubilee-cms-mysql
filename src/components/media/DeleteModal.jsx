import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Text,
  useToast,
} from '@chakra-ui/react';
import { postApi } from 'services/api';

const DeleteModal = ({ isOpen, onClose, id, onSuccess, onDelete }) => {
  const toast = useToast();
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    // if (!id) return;
    if (id === null || id === undefined || id === '') return;
    setDeleting(true);
    try {
      if (onDelete) {
        await onDelete(id);
      } else {
        await postApi.remove(id);
      }
      toast({ title: 'Deleted successfully', status: 'success' });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast({
        title: 'Delete failed',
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

export default DeleteModal;
