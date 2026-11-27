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
  SimpleGrid,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  VStack,
  Divider,
  useToast,
} from '@chakra-ui/react';
import { DeleteIcon, ViewIcon } from '@chakra-ui/icons';
import axios from 'axios';
import { API_BASE_URL } from 'services/api';

// Same deployed backend host the Leads page already calls
// (https://jubilee-backend.vercel.app/api/v1/leads) — assumes the
// quote-drafts module lives on that same backend. Confirm this is where
// it's actually deployed before relying on it.
const API_BASE = `${API_BASE_URL}/quote-drafts`;

/** One label/value pair — the building block every detail section below is made of. Renders nothing if the value is empty, so a section never shows a wall of blank rows. */
const DetailField = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <Box>
      <Text fontWeight="bold" color="brand.700" fontSize="sm">
        {label}
      </Text>
      <Text fontSize="md" color="gray.700">
        {String(value)}
      </Text>
    </Box>
  );
};

/** A titled group of DetailFields — used for every section (Personal Info, Billing, Spouse, ...) in the View Details modal. Omitted entirely by the caller when a section has nothing to show (see the `show*` checks in the modal body below). */
const DetailSection = ({ title, children }) => (
  <Box w="full">
    <Text fontWeight="bold" color="brand.700" mb={3} fontSize="md">
      {title}
    </Text>
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      {children}
    </SimpleGrid>
    <Divider mt={5} borderColor="brand.100" />
  </Box>
);

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } =
    useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const toast = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(API_BASE);
      setOrders(data.data || []);
    } catch {
      toast({ title: 'Failed to load orders', status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleView = (order) => {
    setSelectedOrder(order);
    onViewOpen();
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    onDeleteOpen();
  };

  // Built locally rather than reusing the shared DeleteModal component —
  // that component is hardcoded to DELETE /api/v1/posts/:id regardless of
  // which page opens it, so it would silently delete the wrong resource
  // here. Worth fixing at the shared-component level separately; this
  // keeps the Orders page correct in the meantime without touching
  // something other pages already depend on.
  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${API_BASE}/${deleteId}`);
      toast({ title: 'Deleted successfully', status: 'success' });
      onDeleteClose();
      fetchOrders();
    } catch {
      toast({ title: 'Delete failed', status: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  const statusColor = (status) => (status === 'submitted' ? 'green.500' : 'orange.400');

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Heading fontFamily="DM Sans" mb={6}>
        Orders
      </Heading>

      <TableContainer>
        <Table variant="striped" colorScheme="gray">
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>CNIC</Th>
              <Th>Product</Th>
              <Th>Coverage Type</Th>
              <Th>Status</Th>
              <Th>Last Updated</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {loading ? (
              <Tr>
                <Td colSpan={7} textAlign="center">
                  Loading...
                </Td>
              </Tr>
            ) : orders.length === 0 ? (
              <Tr>
                <Td colSpan={7} textAlign="center">
                  No orders found
                </Td>
              </Tr>
            ) : (
              orders.map((order) => (
                <Tr key={order.id}>
                  <Td>{order.name || '-'}</Td>
                  <Td>{order.cnic || '-'}</Td>
                  <Td>{order.selectedProduct || '-'}</Td>
                  <Td>{order.planStructure || '-'}</Td>
                  <Td>
                    <Badge
                      bg={statusColor(order.status)}
                      color="white"
                      px={4}
                      py={1}
                      borderRadius="full"
                      fontSize="sm"
                      textTransform="capitalize"
                    >
                      {order.status || 'draft'}
                    </Badge>
                  </Td>
                  <Td>
                    {order.updatedAt
                      ? new Date(order.updatedAt).toLocaleString()
                      : '-'}
                  </Td>
                  <Td>
                    <Flex gap={2}>
                      <Tooltip label="View Details">
                        <IconButton
                          icon={<ViewIcon />}
                          colorScheme="brand"
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(order)}
                        />
                      </Tooltip>
                      <Tooltip label="Delete">
                        <IconButton
                          icon={<DeleteIcon />}
                          colorScheme="brand"
                          size="sm"
                          onClick={() => handleDeleteClick(order.id)}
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

      {/* Delete confirmation */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm Delete</ModalHeader>
          <ModalBody>
            <Text>Are you sure? This action cannot be undone.</Text>
          </ModalBody>
          <ModalFooter>
            <Button mr={3} onClick={onDeleteClose}>
              Cancel
            </Button>
            <Button
              colorScheme="red"
              isLoading={deleting}
              onClick={handleDeleteConfirm}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* View Details */}
      <Modal
        isOpen={isViewOpen}
        onClose={onViewClose}
        size={{ base: 'md', md: 'lg', lg: 'xl' }}
        isCentered
        scrollBehavior="inside"
      >
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(12px)" />
        <ModalContent borderRadius="2xl" boxShadow="2xl" overflow="hidden">
          {selectedOrder && (() => {
            const o = selectedOrder;

            // Every section below is genuinely optional — most products
            // only populate a handful of these (e.g. Spouse Details only
            // exists for Family HealthCare/International Travel/Home
            // Trip), so each section is only rendered when it actually
            // has something to show, the same way the Leads modal already
            // switches its own content by inquiryType.
            const showBilling = Boolean(o.billing?.name);
            const showBeneficiary = Boolean(o.beneficiary?.name);
            const showSpouse = Boolean(o.spouse?.name);
            const showKids = Array.isArray(o.kids) && o.kids.length > 0;
            const showSponsor = Boolean(o.sponsor?.name);
            const showHomeCare =
              o.selectedProduct === 'HomeCare' || Boolean(o.homeArea);
            const showTravel = Boolean(
              o.departure ||
                o.destination ||
                o.durationDays ||
                o.travelPurpose ||
                o.passportNo,
            );
            const showStudentTravel = Boolean(o.instituteName);

            return (
              <>
                <ModalHeader bg="brand.500" color="white" py={8} textAlign="center">
                  <Heading fontFamily="DM Sans" size="lg">
                    {o.selectedProduct || 'Order'} Details
                  </Heading>
                  <Text fontSize="md" mt={2} opacity={0.95}>
                    Submitted by {o.name || 'Unknown'}
                  </Text>
                </ModalHeader>

                <ModalCloseButton color="white" />

                <ModalBody py={10} px={{ base: 6, md: 10 }}>
                  <VStack spacing={6} align="stretch">
                    <DetailSection title="Plan Selection">
                      <DetailField label="Category" value={o.coverageType} />
                      <DetailField label="Coverage Type" value={o.planStructure} />
                      <DetailField label="Product" value={o.selectedProduct} />
                      <DetailField label="Plan Tier" value={o.planTier} />
                      <DetailField label="Status" value={o.status} />
                      <DetailField label="Current Step" value={o.currentStep} />
                    </DetailSection>

                    <DetailSection title="Personal Information">
                      <DetailField label="Name" value={o.name} />
                      <DetailField label="Email" value={o.email} />
                      <DetailField label="Phone" value={o.phone} />
                      <DetailField label="CNIC" value={o.cnic} />
                      <DetailField label="CNIC Issue Date" value={o.cnicIssueDate} />
                      <DetailField label="Date of Birth" value={o.dob} />
                      <DetailField label="Gender" value={o.gender} />
                      <DetailField label="Occupation" value={o.occupation} />
                      <DetailField label="Address" value={o.address} />
                    </DetailSection>

                    {showHomeCare && (
                      <DetailSection title="HomeCare Details">
                        <DetailField label="I Live In" value={o.homeLiveIn} />
                        <DetailField label="Home Area" value={o.homeArea} />
                        <DetailField label="Area Unit" value={o.homeAreaUnit} />
                        <DetailField
                          label="Ownership Status"
                          value={o.homeOwnershipStatus}
                        />
                        <DetailField
                          label="Building / Structure Covered"
                          value={o.homeCoverBuilding ? 'Yes' : 'No'}
                        />
                        <DetailField
                          label="Building Sum Insured"
                          value={o.homeBuildingSumInsured}
                        />
                        <DetailField
                          label="Loss of Rent Covered"
                          value={o.homeCoverLossOfRent ? 'Yes' : 'No'}
                        />
                        <DetailField
                          label="Home Contents Covered"
                          value={o.homeCoverHomeContents ? 'Yes' : 'No'}
                        />
                        <DetailField
                          label="Home Contents Sum Insured"
                          value={o.homeContentsSumInsured}
                        />
                        <DetailField
                          label="Cash & Jewelry Covered"
                          value={o.homeCoverCashJewelry ? 'Yes' : 'No'}
                        />
                      </DetailSection>
                    )}

                    {showTravel && (
                      <DetailSection title="Travel Details">
                        <DetailField label="Departure" value={o.departure} />
                        <DetailField label="Destination" value={o.destination} />
                        <DetailField label="Departure Date" value={o.departureDate} />
                        <DetailField label="Duration (Days)" value={o.durationDays} />
                        <DetailField
                          label="Duration (Months)"
                          value={o.durationMonths}
                        />
                        <DetailField label="Travel Purpose" value={o.travelPurpose} />
                        <DetailField label="Passport Number" value={o.passportNo} />
                        <DetailField label="Cover Option" value={o.coverOption} />
                        <DetailField label="Traveling" value={o.travelingWith} />
                      </DetailSection>
                    )}

                    {showStudentTravel && (
                      <DetailSection title="Student Travel Details">
                        <DetailField label="Institute Name" value={o.instituteName} />
                        <DetailField label="Program Name" value={o.programName} />
                        <DetailField
                          label="Program Duration"
                          value={o.programDuration}
                        />
                        <DetailField
                          label="Reference Letter"
                          value={o.referenceLetter}
                        />
                        <DetailField
                          label="Insure Tuition Fee"
                          value={o.insureTuitionFee}
                        />
                      </DetailSection>
                    )}

                    {(o.insuranceFor || o.numberOfKids) && (
                      <DetailSection title="Family Selection">
                        <DetailField label="Insurance For" value={o.insuranceFor} />
                        <DetailField label="Number of Kids" value={o.numberOfKids} />
                      </DetailSection>
                    )}

                    {showSpouse && (
                      <DetailSection title="Spouse Details">
                        <DetailField label="Name" value={o.spouse?.name} />
                        <DetailField label="CNIC" value={o.spouse?.cnic} />
                        <DetailField
                          label="CNIC Issue Date"
                          value={o.spouse?.cnicIssueDate}
                        />
                        <DetailField label="Date of Birth" value={o.spouse?.dob} />
                        <DetailField
                          label="Passport Number"
                          value={o.spouse?.passportNo}
                        />
                      </DetailSection>
                    )}

                    {showKids &&
                      o.kids.map((kid, index) => (
                        <DetailSection
                          key={index}
                          title={`Kid ${index + 1} Details`}
                        >
                          <DetailField label="Name" value={kid.name} />
                          <DetailField label="Date of Birth" value={kid.dob} />
                          <DetailField label="Relationship" value={kid.relationship} />
                          <DetailField
                            label="Passport Number"
                            value={kid.passportNo}
                          />
                        </DetailSection>
                      ))}

                    {showBeneficiary && (
                      <DetailSection title="Beneficiary Details">
                        <DetailField label="Name" value={o.beneficiary?.name} />
                        <DetailField
                          label="Relationship"
                          value={o.beneficiary?.relationship}
                        />
                        <DetailField label="Mobile" value={o.beneficiary?.mobile} />
                        <DetailField label="CNIC" value={o.beneficiary?.cnic} />
                        <DetailField
                          label="CNIC Issue Date"
                          value={o.beneficiary?.cnicIssueDate}
                        />
                      </DetailSection>
                    )}

                    {showSponsor && (
                      <DetailSection title="Sponsor Details">
                        <DetailField label="Name" value={o.sponsor?.name} />
                        <DetailField label="Mobile" value={o.sponsor?.mobile} />
                        <DetailField label="Address" value={o.sponsor?.address} />
                      </DetailSection>
                    )}

                    {showBilling && (
                      <DetailSection title="Billing Information">
                        <DetailField label="Name" value={o.billing?.name} />
                        <DetailField label="Mobile" value={o.billing?.mobile} />
                        <DetailField label="Email" value={o.billing?.email} />
                        <DetailField label="Address" value={o.billing?.address} />
                      </DetailSection>
                    )}

                    <DetailSection title="Additional">
                      <DetailField label="Referred By" value={o.referredBy} />
                      <DetailField label="Branch" value={o.branch} />
                      <DetailField label="Agent" value={o.agent} />
                      <DetailField label="Coupon Code" value={o.couponCode} />
                    </DetailSection>

                    <Flex justify="space-between">
                      <Text fontWeight="medium" color="gray.600">
                        Created On
                      </Text>
                      <Text fontWeight="medium">
                        {o.createdAt
                          ? new Date(o.createdAt).toLocaleString()
                          : '-'}
                      </Text>
                    </Flex>
                    <Flex justify="space-between">
                      <Text fontWeight="medium" color="gray.600">
                        Last Updated
                      </Text>
                      <Text fontWeight="medium">
                        {o.updatedAt
                          ? new Date(o.updatedAt).toLocaleString()
                          : '-'}
                      </Text>
                    </Flex>
                  </VStack>
                </ModalBody>
              </>
            );
          })()}
        </ModalContent>
      </Modal>
    </Box>
  );
}
