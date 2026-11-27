import React, { useState } from 'react';
import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Image,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import DefaultAuth from 'layouts/auth/Default';
import jubileeLogo from 'assets/img/dashboards/jubileeLogo.png';
import { MdOutlineRemoveRedEye } from 'react-icons/md';
import { RiEyeCloseLine } from 'react-icons/ri';
import { useAuth } from 'contexts/AuthContext';

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const textColor = useColorModeValue('navy.700', 'white');
  const secondary = useColorModeValue('secondaryGray.600', 'gray.400');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Username and password are required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(username.trim(), password);
      navigate('/admin/default', { replace: true });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          'Sign in failed. Please check your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DefaultAuth>
      <Flex
        w="100%"
        maxW="420px"
        mx="auto"
        justify="center"
        direction="column"
      >
        <Box bg="white" borderRadius="12px" p={2} w="fit-content" mb={12}>
          <Image src={jubileeLogo} alt="Jubilee General Insurance" w="170px" objectFit="contain" />
        </Box>
        <Box mb={8}>
          <Heading color={textColor} fontSize="36px" mb={2}>
            Welcome back
          </Heading>
          <Text color={secondary}>Sign in to your Jubilee CMS account.</Text>
        </Box>

        <Box as="form" onSubmit={handleSubmit}>
          {error ? (
            <Alert status="error" mb={5} borderRadius="8px">
              <AlertIcon />
              {error}
            </Alert>
          ) : null}

          <FormControl isRequired mb={5}>
            <FormLabel color={textColor}>Username</FormLabel>
            <Input
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              size="lg"
            />
          </FormControl>

          <FormControl isRequired mb={6}>
            <FormLabel color={textColor}>Password</FormLabel>
            <InputGroup size="lg">
              <Input
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <InputRightElement>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  <Icon as={showPassword ? RiEyeCloseLine : MdOutlineRemoveRedEye} />
                </Button>
              </InputRightElement>
            </InputGroup>
          </FormControl>

          <Button
            type="submit"
            variant="brand"
            w="100%"
            h="50px"
            isLoading={submitting}
            loadingText="Signing in"
          >
            Sign In
          </Button>
        </Box>
        <Text color={secondary} fontSize="sm" mt={12}>
          © {new Date().getFullYear()} Jubilee General Insurance
        </Text>
      </Flex>
    </DefaultAuth>
  );
}
