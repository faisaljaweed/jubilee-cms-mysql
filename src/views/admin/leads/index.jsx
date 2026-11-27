import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Badge,
  IconButton,
  Tooltip,
  Text,
  Flex,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  VStack,
  Divider,
} from '@chakra-ui/react';
import { DeleteIcon, ViewIcon } from '@chakra-ui/icons';
import { useToast } from '@chakra-ui/react';
import axios from 'axios';
import DeleteModal from 'components/media/DeleteModal';
import { API_BASE_URL } from 'services/api';

const SOURCE_LABELS = {
  contact_us: 'Contact Us',
  business_get_in_touch: 'Business – Get In Touch',
  quote_call_now: 'Quote – Call Now',
};

const getLeadSourceLabel = (lead) =>
  SOURCE_LABELS[lead?.source] || lead?.inquiryType || 'Website Lead';

const getLeadEmail = (lead) =>
  lead?.source === 'quote_call_now' ? '-' : lead?.email || '-';

const getLeadMessage = (lead) =>
  lead?.complaintBox ||
  lead?.productDetails?.queryDetails ||
  lead?.complaintDetails?.complaintBox ||
  '';

const DetailField = ({ label, value, accentColor }) => (
  <Box minW={0}>
    <Text fontWeight="bold" color={accentColor} mb={1}>
      {label}
    </Text>
    <Text fontSize="md" color="gray.700" wordBreak="break-word">
      {value || '-'}
    </Text>
  </Box>
);

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);

  const { isOpen, onOpen, onClose } = useDisclosure(); // for delete
  const {
    isOpen: isViewOpen,
    onOpen: onViewOpen,
    onClose: onViewClose,
  } = useDisclosure(); // for view

  const toast = useToast();

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/leads`);
      setLeads(data.data || []);
    } catch {
      toast({ title: 'Failed to load leads', status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleDelete = (id) => {
    setDeleteId(id);
    onOpen();
  };

  const handleView = (lead) => {
    setSelectedLead(lead);
    onViewOpen();
  };

  const handleSuccess = () => {
    fetchLeads();
  };

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Heading fontFamily="DM Sans" mb={6}>
        Leads
      </Heading>

      <TableContainer>
        <Table variant="striped" colorScheme="gray">
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>City</Th>
              <Th>Product / Service Area</Th>
              <Th>Message</Th>
              <Th>Lead Source</Th>
              <Th>Created At</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {loading ? (
              <Tr>
                <Td colSpan={9} textAlign="center">
                  Loading...
                </Td>
              </Tr>
            ) : leads.length === 0 ? (
              <Tr>
                <Td colSpan={9} textAlign="center">
                  No leads found
                </Td>
              </Tr>
            ) : (
              leads.map((lead) => (
                <Tr key={lead.id}>
                  <Td>{lead.name}</Td>
                  <Td>{getLeadEmail(lead)}</Td>
                  <Td>{lead.phone || '-'}</Td>
                  <Td>{lead.city || '-'}</Td>
                  <Td>
                    {lead.source === 'quote_call_now'
                      ? '-'
                      : lead.productServiceArea || '-'}
                  </Td>
                  <Td maxW="240px">
                    {getLeadMessage(lead) ? (
                      <Tooltip label={getLeadMessage(lead)}>
                        <Text noOfLines={2}>{getLeadMessage(lead)}</Text>
                      </Tooltip>
                    ) : (
                      '-'
                    )}
                  </Td>
                  <Td>
                    <Badge
                      bg={
                        lead.inquiryType === 'Complaint'
                          ? 'brand.500'
                          : 'green.500'
                      }
                      color="white"
                      px={4}
                      py={1}
                      borderRadius="full"
                      fontSize="sm"
                    >
                      {getLeadSourceLabel(lead)}
                    </Badge>
                  </Td>
                  <Td>{new Date(lead.createdAt).toLocaleDateString()}</Td>
                  <Td>
                    <Flex gap={2}>
                      <Tooltip label="View Details">
                        <IconButton
                          icon={<ViewIcon />}
                          colorScheme="brand"
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(lead)}
                        />
                      </Tooltip>
                      <Tooltip label="Delete">
                        <IconButton
                          icon={<DeleteIcon />}
                          colorScheme="brand"
                          size="sm"
                          onClick={() => handleDelete(lead.id)}
                        />
                      </Tooltip>
                    </Flex>
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </TableContainer>

      {/* Delete Modal (existing) */}
      <DeleteModal
        isOpen={isOpen}
        onClose={onClose}
        id={deleteId}
        onDelete={(id) => axios.delete(`${API_BASE_URL}/leads/${id}`)}
        onSuccess={handleSuccess}
      />

      {/* View Details Modal – Jubilee Theme Consistent */}
      <Modal
        isOpen={isViewOpen}
        onClose={onViewClose}
        size={{ base: 'md', md: 'lg', lg: 'xl' }}
        isCentered
      >
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(12px)" />
        <ModalContent borderRadius="2xl" boxShadow="2xl" overflow="hidden">
          {selectedLead && (
            <>
              {(() => {
                const isComplaint = selectedLead.inquiryType === 'Complaint';
                const sourceLabel = getLeadSourceLabel(selectedLead);
                const headerBg = isComplaint ? 'brand.500' : 'green.500';
                const accentColor = isComplaint ? 'brand.700' : 'green.500';
                const lightBg = isComplaint ? 'brand.50' : 'green.100';
                const borderColor = isComplaint ? 'brand.300' : 'green.500';
                const dividerColor = isComplaint ? 'brand.200' : 'green.100';

                return (
                  <>
                    <ModalHeader
                      bg={headerBg}
                      color="white"
                      py={8}
                      textAlign="center"
                    >
                      <Heading fontFamily="DM Sans" size="lg">
                        {sourceLabel} Details
                      </Heading>
                      <Text fontSize="md" mt={2} opacity={0.95}>
                        Submitted by {selectedLead.name}
                      </Text>
                    </ModalHeader>

                    <ModalCloseButton color="white" />

                    <ModalBody py={10} px={{ base: 6, md: 10 }}>
                      <VStack spacing={8} align="stretch">
                        <Box
                          display="grid"
                          gridTemplateColumns={{
                            base: '1fr',
                            md: 'repeat(2, minmax(0, 1fr))',
                          }}
                          gap={6}
                        >
                          <DetailField
                            label="Name"
                            value={selectedLead.name}
                            accentColor={accentColor}
                          />
                          <DetailField
                            label="Phone"
                            value={selectedLead.phone}
                            accentColor={accentColor}
                          />
                          {selectedLead.source !== 'quote_call_now' && (
                            <DetailField
                              label="Email"
                              value={selectedLead.email}
                              accentColor={accentColor}
                            />
                          )}
                          {selectedLead.city && (
                            <DetailField
                              label="City"
                              value={selectedLead.city}
                              accentColor={accentColor}
                            />
                          )}
                          {selectedLead.source !== 'quote_call_now' &&
                            selectedLead.productServiceArea && (
                            <DetailField
                              label="Product / Service Area"
                              value={selectedLead.productServiceArea}
                              accentColor={accentColor}
                            />
                          )}
                          {isComplaint &&
                            selectedLead.complaintDetails?.policyNumber && (
                              <DetailField
                                label="Policy Number"
                                value={
                                  selectedLead.complaintDetails.policyNumber
                                }
                                accentColor={accentColor}
                              />
                            )}
                          {isComplaint &&
                            selectedLead.complaintDetails
                              ?.complaintCategory && (
                              <DetailField
                                label="Complaint Category"
                                value={
                                  selectedLead.complaintDetails
                                    .complaintCategory
                                }
                                accentColor={accentColor}
                              />
                            )}
                        </Box>

                        {(selectedLead.complaintBox ||
                          selectedLead.productDetails?.queryDetails ||
                          selectedLead.complaintDetails?.complaintBox) && (
                          <Box w="full">
                            <Text fontWeight="bold" color={accentColor} mb={3}>
                              {isComplaint ? 'Complaint Details' : 'Message'}
                            </Text>
                            <Box
                              p={6}
                              bg={lightBg}
                              borderRadius="2xl"
                              borderWidth="2px"
                              borderColor={borderColor}
                              lineHeight="1.8"
                              whiteSpace="pre-wrap"
                              wordBreak="break-word"
                              fontSize="md"
                              color="gray.800"
                            >
                              {selectedLead.complaintBox ||
                                selectedLead.productDetails?.queryDetails ||
                                selectedLead.complaintDetails?.complaintBox}
                            </Box>
                          </Box>
                        )}

                        <Divider borderColor={dividerColor} />

                        <Flex justify="space-between">
                          <Text fontWeight="medium" color="gray.600">
                            Submitted On
                          </Text>
                          <Text fontWeight="medium">
                            {new Date(selectedLead.createdAt).toLocaleString()}
                          </Text>
                        </Flex>
                      </VStack>
                    </ModalBody>
                  </>
                );
              })()}
            </>
          )}
        </ModalContent>
      </Modal>
    </Box>
  );
}
