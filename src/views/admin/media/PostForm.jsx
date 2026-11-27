import React, { useEffect, useMemo, useState } from 'react';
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
  Text,
  IconButton,
  Wrap,
  WrapItem,
  Image,
  Badge,
  Divider,
  Card,
  CardBody,
  Link,
  SimpleGrid,
} from '@chakra-ui/react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Editor } from '@tinymce/tinymce-react';
import { AddIcon, DeleteIcon, ExternalLinkIcon } from '@chakra-ui/icons';
import { postApi } from 'services/api';

const TINYMCE_KEY = process.env.REACT_APP_TINYMCE_API_KEY;

const MEDIA_SUBCATEGORY_LABELS = {
  commercial: 'Commercials',
  radio: 'Radio',
  press_advertisement: 'Press Advertisements',
  outdoor: 'Outdoor',
  other_campaign: 'Other Campaigns',
};

const CATEGORY_FALLBACK_ROUTES = {
  news: '/admin/media/news',
  interview: '/admin/media/interviews',
  partnership: '/admin/media/partnerships',
  event: '/admin/media/events',
  policyholder_info: '/admin/media/policyholder-info',
};

const MEDIA_KIT_FALLBACK_ROUTES = {
  commercial: '/admin/media/kit/commercials',
  radio: '/admin/media/kit/radio',
  press_advertisement: '/admin/media/kit/press-advertisements',
  outdoor: '/admin/media/kit/outdoor',
  other_campaign: '/admin/media/kit/other-campaigns',
};

const schema = yup.object({
  title: yup.string().trim().required('Title is required'),
  category: yup.string().required('Category is required'),
  subCategory: yup.string().nullable(),
  status: yup.string().oneOf(['draft', 'published']),
});

const getEmptyVideoGroup = () => ({ title: '', youtubeLinks: [''] });
const getEmptyAudioGroup = () => ({ title: '', audios: [], files: [] });
const getEmptyImageGroup = () => ({ title: '', images: [], files: [] });

const toArray = (value) => (Array.isArray(value) ? value : []);

const getRedirectPath = (category, subCategory) => {
  if (category === 'media_kit') {
    return MEDIA_KIT_FALLBACK_ROUTES[subCategory] || '/admin/media/kit/commercials';
  }

  return CATEGORY_FALLBACK_ROUTES[category] || '/admin/media/news';
};

const normalizeYoutubeLinks = (links = []) =>
  toArray(links)
    .map((link) => String(link || '').trim())
    .filter(Boolean);

const normalizeVideoGroups = (groups = [], fallbackLinks = []) => {
  if (Array.isArray(groups) && groups.length) {
    return groups.map((group) => ({
      title: group.title || '',
      youtubeLinks: group.youtubeLinks?.length ? group.youtubeLinks : [''],
    }));
  }

  if (fallbackLinks?.length) {
    return [{ title: 'Videos', youtubeLinks: fallbackLinks }];
  }

  return [getEmptyVideoGroup()];
};

const normalizeAudioGroups = (groups = [], post = null) => {
  if (Array.isArray(groups) && groups.length) {
    return groups.map((group) => ({
      title: group.title || '',
      audios: toArray(group.audios),
      files: [],
    }));
  }

  if (post?.audioUrl) {
    return [
      {
        title: 'Audio',
        audios: [{ url: post.audioUrl, publicId: post.audioPublicId }],
        files: [],
      },
    ];
  }

  return [getEmptyAudioGroup()];
};

const normalizeImageGroups = (groups = [], post = null) => {
  if (Array.isArray(groups) && groups.length) {
    return groups.map((group) => ({
      title: group.title || '',
      images: toArray(group.images),
      files: [],
    }));
  }

  if (post?.additionalImages?.length) {
    return [
      {
        title: 'Images',
        images: post.additionalImages,
        files: [],
      },
    ];
  }

  return [getEmptyImageGroup()];
};

const FileNames = ({ files = [] }) => {
  if (!files.length) return null;

  return (
    <VStack align="stretch" spacing={1} mt={2}>
      {files.map((file, index) => (
        <Text key={`${file.name}-${index}`} fontSize="sm" color="gray.600">
          New file: {file.name}
        </Text>
      ))}
    </VStack>
  );
};

const ExistingMediaList = ({ items = [], type = 'file', onRemove }) => {
  if (!items.length) return null;

  return (
    <VStack align="stretch" spacing={2} mt={3}>
      {items.map((item, index) => (
        <HStack
          key={`${item.url || item.publicId || index}-${index}`}
          justify="space-between"
          p={3}
          border="1px solid"
          borderColor="gray.200"
          borderRadius="md"
        >
          <HStack spacing={3} minW={0}>
            {type === 'image' && item.url ? (
              <Image
                src={item.url}
                boxSize="52px"
                objectFit="cover"
                borderRadius="md"
              />
            ) : null}
            <Link href={item.url} isExternal color="blue.500" noOfLines={1}>
              Existing {type} {index + 1} <ExternalLinkIcon mx="2px" />
            </Link>
          </HStack>
          <IconButton
            icon={<DeleteIcon />}
            size="sm"
            variant="ghost"
            colorScheme="red"
            onClick={() => onRemove(index)}
            aria-label={`Remove existing ${type}`}
          />
        </HStack>
      ))}
    </VStack>
  );
};

const PostForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const queryCategory = searchParams.get('category') || '';
  const querySubCategory = searchParams.get('subCategory') || '';

  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState(null);
  const [videoGroups, setVideoGroups] = useState([getEmptyVideoGroup()]);
  const [audioGroups, setAudioGroups] = useState([getEmptyAudioGroup()]);
  const [imageGroups, setImageGroups] = useState([getEmptyImageGroup()]);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      category: queryCategory,
      subCategory: querySubCategory,
      status: 'draft',
      contentHtml: '',
      youtubeLinks: [''],
    },
  });

  const {
    fields: youtubeFields,
    append: appendYoutube,
    remove: removeYoutube,
  } = useFieldArray({ control, name: 'youtubeLinks' });

  const category = watch('category');
  const subCategory = watch('subCategory');

  const pageTitle = useMemo(() => {
    if (id) return 'Edit Media Item';
    if (category === 'media_kit' && subCategory) {
      return `Create ${MEDIA_SUBCATEGORY_LABELS[subCategory] || 'Media Kit Item'}`;
    }
    return 'Create Media Item';
  }, [category, id, subCategory]);

  useEffect(() => {
    if (id) {
      fetchItem();
      return;
    }

    reset({
      title: '',
      category: queryCategory,
      subCategory: querySubCategory,
      status: 'draft',
      contentHtml: '',
      youtubeLinks: [''],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, queryCategory, querySubCategory]);

  const fetchItem = async () => {
    setLoading(true);
    try {
      const { data } = await postApi.getById(id);
      const post = data.data;

      reset({
        title: post.title || '',
        category: post.category || '',
        subCategory: post.subCategory || '',
        status: post.status || 'draft',
        contentHtml: post.contentHtml || '',
        youtubeLinks: post.youtubeLinks?.length ? post.youtubeLinks : [''],
      });

      setVideoGroups(normalizeVideoGroups(post.videoGroups, post.youtubeLinks));
      setAudioGroups(normalizeAudioGroups(post.audioGroups, post));
      setImageGroups(normalizeImageGroups(post.imageGroups, post));
      setItem(post);
    } catch (err) {
      toast({
        title: 'Failed to load item',
        description: err.response?.data?.message || 'Please try again.',
        status: 'error',
      });
      navigate('/admin/media/news');
    } finally {
      setLoading(false);
    }
  };

  const uploadEditorFile = async (file, progress) => {
    const { data } = await postApi.uploadEditorFile(file, (event) => {
      if (!event.total) return;
      progress((event.loaded / event.total) * 100);
    });

    if (!data?.url) throw new Error('Invalid upload response');
    return data.url;
  };

  const validateBeforeSubmit = (data) => {
    if (data.category === 'media_kit' && !data.subCategory) {
      throw new Error('Media Kit type is required');
    }

    const requiresContent =
      ['news', 'partnership', 'event'].includes(data.category) ||
      (data.category === 'media_kit' && data.subCategory === 'other_campaign');

    if (requiresContent && !String(data.contentHtml || '').trim()) {
      throw new Error('Detail description is required');
    }

    if (data.category === 'interview') {
      const links = normalizeYoutubeLinks(data.youtubeLinks);
      if (!links.length) throw new Error('At least one YouTube link is required');
    }

    if (data.category === 'media_kit' && data.subCategory === 'commercial') {
      const validGroups = videoGroups
        .map((group) => ({
          title: String(group.title || '').trim(),
          youtubeLinks: normalizeYoutubeLinks(group.youtubeLinks),
        }))
        .filter((group) => group.title || group.youtubeLinks.length);

      if (!validGroups.length) {
        throw new Error('At least one commercial video group is required');
      }

      const incompleteGroup = validGroups.find(
        (group) => !group.title || !group.youtubeLinks.length,
      );

      if (incompleteGroup) {
        throw new Error('Every commercial group needs a title and at least one YouTube link');
      }
    }

    if (data.category === 'media_kit' && data.subCategory === 'radio') {
      const validGroups = audioGroups.filter(
        (group) =>
          String(group.title || '').trim() ||
          group.audios?.length ||
          group.files?.length,
      );

      if (!validGroups.length) {
        throw new Error('At least one radio group is required');
      }

      const incompleteGroup = validGroups.find(
        (group) =>
          !String(group.title || '').trim() ||
          (!group.audios?.length && !group.files?.length),
      );

      if (incompleteGroup) {
        throw new Error('Every radio group needs a title and at least one audio file');
      }
    }

    if (data.category === 'media_kit' && data.subCategory === 'outdoor') {
      const validGroups = imageGroups.filter(
        (group) =>
          String(group.title || '').trim() ||
          group.images?.length ||
          group.files?.length,
      );

      if (!validGroups.length) {
        throw new Error('At least one outdoor image group is required');
      }

      const incompleteGroup = validGroups.find(
        (group) =>
          !String(group.title || '').trim() ||
          (!group.images?.length && !group.files?.length),
      );

      if (incompleteGroup) {
        throw new Error('Every outdoor group needs a title and at least one image');
      }
    }
  };

  const appendFlatYoutubeLinks = (formData, links = []) => {
    normalizeYoutubeLinks(links).forEach((link) => {
      formData.append('youtubeLinks', link);
    });
  };

  const appendVideoGroups = (formData) => {
    const groups = videoGroups
      .map((group) => ({
        title: String(group.title || '').trim(),
        youtubeLinks: normalizeYoutubeLinks(group.youtubeLinks),
      }))
      .filter((group) => group.title && group.youtubeLinks.length);

    if (groups.length) {
      formData.append('videoGroups', JSON.stringify(groups));
      groups.flatMap((group) => group.youtubeLinks).forEach((link) => {
        formData.append('youtubeLinks', link);
      });
    }
  };

  const appendAudioGroups = (formData) => {
    let fileIndex = 0;

    const groups = audioGroups
      .map((group) => {
        const fileIndexes = [];
        toArray(group.files).forEach((file) => {
          fileIndexes.push(fileIndex);
          formData.append('audioGroupFiles', file);
          fileIndex += 1;
        });

        return {
          title: String(group.title || '').trim(),
          audios: toArray(group.audios).map((audio) => ({
            url: audio.url,
            publicId: audio.publicId,
            originalName: audio.originalName,
          })),
          fileIndexes,
        };
      })
      .filter(
        (group) => group.title && (group.audios.length || group.fileIndexes.length),
      );

    if (groups.length) {
      formData.append('audioGroups', JSON.stringify(groups));
    }
  };

  const appendImageGroups = (formData) => {
    let fileIndex = 0;

    const groups = imageGroups
      .map((group) => {
        const fileIndexes = [];
        toArray(group.files).forEach((file) => {
          fileIndexes.push(fileIndex);
          formData.append('imageGroupFiles', file);
          fileIndex += 1;
        });

        return {
          title: String(group.title || '').trim(),
          images: toArray(group.images).map((image) => ({
            url: image.url,
            publicId: image.publicId,
            originalName: image.originalName,
          })),
          fileIndexes,
        };
      })
      .filter(
        (group) => group.title && (group.images.length || group.fileIndexes.length),
      );

    if (groups.length) {
      formData.append('imageGroups', JSON.stringify(groups));
    }
  };

  const onSubmit = async (data) => {
    try {
      validateBeforeSubmit(data);

      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('category', data.category);
      if (data.subCategory) formData.append('subCategory', data.subCategory);
      if (data.status) formData.append('status', data.status);
      if (data.contentHtml) formData.append('contentHtml', data.contentHtml);

      if (data.category === 'interview') {
        appendFlatYoutubeLinks(formData, data.youtubeLinks);
      }

      if (data.category === 'media_kit' && data.subCategory === 'commercial') {
        appendVideoGroups(formData);
      }

      if (data.category === 'media_kit' && data.subCategory === 'radio') {
        appendAudioGroups(formData);
      }

      if (data.category === 'media_kit' && data.subCategory === 'outdoor') {
        appendImageGroups(formData);
      }

      if (data.coverImage?.[0]) formData.append('coverImage', data.coverImage[0]);
      if (data.audio?.[0]) formData.append('audio', data.audio[0]);
      if (data.pdf?.[0]) formData.append('pdf', data.pdf[0]);

      if (data.additionalImages?.length) {
        Array.from(data.additionalImages).forEach((file) => {
          if (file) formData.append('additionalImages', file);
        });
      }

      if (id) {
        await postApi.update(id, formData);
        toast({ title: 'Updated successfully', status: 'success' });
      } else {
        await postApi.create(formData);
        toast({ title: 'Created successfully', status: 'success' });
      }

      navigate(getRedirectPath(data.category, data.subCategory));
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message || 'Something went wrong',
        status: 'error',
      });
    }
  };

  const updateVideoGroup = (groupIndex, patch) => {
    setVideoGroups((prev) =>
      prev.map((group, index) =>
        index === groupIndex ? { ...group, ...patch } : group,
      ),
    );
  };

  const updateVideoLink = (groupIndex, linkIndex, value) => {
    setVideoGroups((prev) =>
      prev.map((group, index) => {
        if (index !== groupIndex) return group;
        const youtubeLinks = [...toArray(group.youtubeLinks)];
        youtubeLinks[linkIndex] = value;
        return { ...group, youtubeLinks };
      }),
    );
  };

  const removeVideoLink = (groupIndex, linkIndex) => {
    setVideoGroups((prev) =>
      prev.map((group, index) => {
        if (index !== groupIndex) return group;
        const youtubeLinks = toArray(group.youtubeLinks).filter(
          (_, i) => i !== linkIndex,
        );
        return { ...group, youtubeLinks: youtubeLinks.length ? youtubeLinks : [''] };
      }),
    );
  };

  const updateAudioGroup = (groupIndex, patch) => {
    setAudioGroups((prev) =>
      prev.map((group, index) =>
        index === groupIndex ? { ...group, ...patch } : group,
      ),
    );
  };

  const updateImageGroup = (groupIndex, patch) => {
    setImageGroups((prev) =>
      prev.map((group, index) =>
        index === groupIndex ? { ...group, ...patch } : group,
      ),
    );
  };

  if (loading) {
    return (
      <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
        <Spinner />
      </Box>
    );
  }

  return (
    <Box pt={{ base: '90px', md: '40px', xl: '40px' }} p={8}>
      <Heading mb={8} fontFamily="DM Sans">
        {pageTitle}
      </Heading>

      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={6} align="stretch">
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
            <FormControl isInvalid={errors.category}>
              <FormLabel>Category</FormLabel>
              <Select {...register('category')} placeholder="Select category" isDisabled={Boolean(id)}>
                <option value="news">News</option>
                <option value="interview">Interviews</option>
                <option value="partnership">Partnerships</option>
                <option value="event">Events</option>
                <option value="policyholder_info">Policyholder's Information</option>
                <option value="media_kit">Media Kit</option>
              </Select>
              <FormErrorMessage>{errors.category?.message}</FormErrorMessage>
            </FormControl>

            {category === 'media_kit' && (
              <FormControl isInvalid={errors.subCategory}>
                <FormLabel>Media Kit Type</FormLabel>
                <Select {...register('subCategory')} placeholder="Select media kit type" isDisabled={Boolean(id)}>
                  <option value="commercial">Commercials</option>
                  <option value="radio">Radio</option>
                  <option value="press_advertisement">Press Advertisements</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="other_campaign">Other Campaigns</option>
                </Select>
                <FormErrorMessage>{errors.subCategory?.message}</FormErrorMessage>
              </FormControl>
            )}
          </SimpleGrid>

          <FormControl isInvalid={errors.title}>
            <FormLabel>Title</FormLabel>
            <Input {...register('title')} placeholder="Enter title" />
            <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
          </FormControl>

          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
            <FormControl>
              <FormLabel>Feature Image</FormLabel>
              <Input type="file" accept="image/*" {...register('coverImage')} />
              {item?.coverImage && <Image src={item.coverImage} mt={4} maxH="200px" borderRadius="md" />}
            </FormControl>

            <FormControl>
              <FormLabel>Status</FormLabel>
              <Select {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </FormControl>
          </SimpleGrid>

          {(category && ['news', 'partnership', 'event'].includes(category)) ||
          (category === 'media_kit' && subCategory === 'other_campaign') ? (
            <FormControl>
              <FormLabel>Detail Description</FormLabel>
              <Controller
                name="contentHtml"
                control={control}
                render={({ field }) => (
                  <Editor
                    apiKey={TINYMCE_KEY}
                    value={field.value}
                    onEditorChange={field.onChange}
                    init={{
                      height: 500,
                      menubar: true,
                      plugins:
                        'advlist autolink lists link image media charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime table help wordcount',
                      toolbar:
                        'undo redo | formatselect | bold italic | alignleft aligncenter alignright | bullist numlist | link image media | code',
                      automatic_uploads: true,
                      images_upload_handler: async (blobInfo, progress) => {
                        return await uploadEditorFile(
                          blobInfo.blob(),
                          progress,
                        );
                      },
                      file_picker_types: 'image media',
                      file_picker_callback: (callback, value, meta) => {
                        const input = document.createElement('input');
                        input.setAttribute('type', 'file');
                        input.setAttribute(
                          'accept',
                          meta.filetype === 'image' ? 'image/*' : 'video/*',
                        );

                        input.onchange = async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;

                          try {
                            const url = await uploadEditorFile(file, () => {});
                            callback(url, {
                              alt: file.name,
                              title: file.name,
                              text: file.name,
                            });
                          } catch (err) {
                            toast({
                              title: 'Upload failed',
                              description:
                                err.response?.data?.message || err.message,
                              status: 'error',
                            });
                          }
                        };

                        input.click();
                      },
                      paste_data_images: true,
                    }}
                  />
                )}
              />
            </FormControl>
          ) : null}

          {category === 'interview' ? (
            <Card variant="outline">
              <CardBody>
                <FormControl>
                  <FormLabel>YouTube Links</FormLabel>
                  <VStack align="stretch" spacing={3}>
                    {youtubeFields.map((field, index) => (
                      <HStack key={field.id}>
                        <Input
                          {...register(`youtubeLinks.${index}`)}
                          placeholder="https://youtube.com/..."
                        />
                        <IconButton
                          icon={<DeleteIcon />}
                          onClick={() => removeYoutube(index)}
                          aria-label="Remove YouTube link"
                        />
                      </HStack>
                    ))}
                    <Button leftIcon={<AddIcon />} onClick={() => appendYoutube('')} size="sm" alignSelf="flex-start">
                      Add Link
                    </Button>
                  </VStack>
                </FormControl>
              </CardBody>
            </Card>
          ) : null}

          {category === 'media_kit' && subCategory === 'commercial' ? (
            <Card variant="outline">
              <CardBody>
                <HStack justify="space-between" mb={4}>
                  <Box>
                    <Heading size="md">Commercial Video Groups</Heading>
                    <Text color="gray.500" fontSize="sm">
                      Add a section title, then one or multiple YouTube links under it.
                    </Text>
                  </Box>
                  <Button leftIcon={<AddIcon />} size="sm" onClick={() => setVideoGroups((prev) => [...prev, getEmptyVideoGroup()])}>
                    Add Group
                  </Button>
                </HStack>

                <VStack align="stretch" spacing={5}>
                  {videoGroups.map((group, groupIndex) => (
                    <Box key={groupIndex} p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack justify="space-between" mb={3}>
                        <FormControl>
                          <FormLabel>Video Group Title</FormLabel>
                          <Input
                            value={group.title}
                            onChange={(e) => updateVideoGroup(groupIndex, { title: e.target.value })}
                            placeholder="e.g. TVC Campaign 2025"
                          />
                        </FormControl>
                        <IconButton
                          mt={8}
                          icon={<DeleteIcon />}
                          colorScheme="red"
                          variant="ghost"
                          onClick={() => setVideoGroups((prev) => prev.length > 1 ? prev.filter((_, i) => i !== groupIndex) : [getEmptyVideoGroup()])}
                          aria-label="Remove video group"
                        />
                      </HStack>

                      <VStack align="stretch" spacing={2}>
                        {toArray(group.youtubeLinks).map((link, linkIndex) => (
                          <HStack key={linkIndex}>
                            <Input
                              value={link}
                              onChange={(e) => updateVideoLink(groupIndex, linkIndex, e.target.value)}
                              placeholder="https://youtube.com/..."
                            />
                            <IconButton
                              icon={<DeleteIcon />}
                              onClick={() => removeVideoLink(groupIndex, linkIndex)}
                              aria-label="Remove video link"
                            />
                          </HStack>
                        ))}
                        <Button
                          leftIcon={<AddIcon />}
                          size="sm"
                          alignSelf="flex-start"
                          onClick={() => updateVideoGroup(groupIndex, { youtubeLinks: [...toArray(group.youtubeLinks), ''] })}
                        >
                          Add Video Link
                        </Button>
                      </VStack>
                    </Box>
                  ))}
                </VStack>
              </CardBody>
            </Card>
          ) : null}

          {category === 'media_kit' && subCategory === 'radio' ? (
            <Card variant="outline">
              <CardBody>
                <HStack justify="space-between" mb={4}>
                  <Box>
                    <Heading size="md">Radio Audio Groups</Heading>
                    <Text color="gray.500" fontSize="sm">
                      Add a title, then upload one or multiple audio files under it.
                    </Text>
                  </Box>
                  <Button leftIcon={<AddIcon />} size="sm" onClick={() => setAudioGroups((prev) => [...prev, getEmptyAudioGroup()])}>
                    Add Group
                  </Button>
                </HStack>

                <VStack align="stretch" spacing={5}>
                  {audioGroups.map((group, groupIndex) => (
                    <Box key={groupIndex} p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack justify="space-between" align="start" mb={3}>
                        <FormControl>
                          <FormLabel>Audio Group Title</FormLabel>
                          <Input
                            value={group.title}
                            onChange={(e) => updateAudioGroup(groupIndex, { title: e.target.value })}
                            placeholder="e.g. Ramadan Radio Campaign"
                          />
                        </FormControl>
                        <IconButton
                          mt={8}
                          icon={<DeleteIcon />}
                          colorScheme="red"
                          variant="ghost"
                          onClick={() => setAudioGroups((prev) => prev.length > 1 ? prev.filter((_, i) => i !== groupIndex) : [getEmptyAudioGroup()])}
                          aria-label="Remove audio group"
                        />
                      </HStack>

                      <FormControl>
                        <FormLabel>Audio Files</FormLabel>
                        <Input
                          type="file"
                          accept="audio/*"
                          multiple
                          onChange={(e) => updateAudioGroup(groupIndex, { files: Array.from(e.target.files || []) })}
                        />
                        <FileNames files={group.files} />
                        <ExistingMediaList
                          items={group.audios || []}
                          type="audio"
                          onRemove={(mediaIndex) => updateAudioGroup(groupIndex, { audios: toArray(group.audios).filter((_, i) => i !== mediaIndex) })}
                        />
                      </FormControl>
                    </Box>
                  ))}
                </VStack>
              </CardBody>
            </Card>
          ) : null}

          {category === 'media_kit' && subCategory === 'press_advertisement' ? (
            <FormControl>
              <FormLabel>Press Advertisement Images</FormLabel>
              <Input type="file" accept="image/*" multiple {...register('additionalImages')} />
              {item?.additionalImages?.length > 0 && (
                <Wrap mt={4}>
                  {item.additionalImages.map((img, i) => (
                    <WrapItem key={i}>
                      <Image src={img.url} maxH="150px" borderRadius="md" />
                    </WrapItem>
                  ))}
                </Wrap>
              )}
              <Text color="gray.500" fontSize="sm" mt={2}>
                Uploading new images on edit will replace the existing flat press advertisement images.
              </Text>
            </FormControl>
          ) : null}

          {category === 'media_kit' && subCategory === 'outdoor' ? (
            <Card variant="outline">
              <CardBody>
                <HStack justify="space-between" mb={4}>
                  <Box>
                    <Heading size="md">Outdoor Image Groups</Heading>
                    <Text color="gray.500" fontSize="sm">
                      Add a title, then upload one or multiple images under it.
                    </Text>
                  </Box>
                  <Button leftIcon={<AddIcon />} size="sm" onClick={() => setImageGroups((prev) => [...prev, getEmptyImageGroup()])}>
                    Add Group
                  </Button>
                </HStack>

                <VStack align="stretch" spacing={5}>
                  {imageGroups.map((group, groupIndex) => (
                    <Box key={groupIndex} p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack justify="space-between" align="start" mb={3}>
                        <FormControl>
                          <FormLabel>Image Group Title</FormLabel>
                          <Input
                            value={group.title}
                            onChange={(e) => updateImageGroup(groupIndex, { title: e.target.value })}
                            placeholder="e.g. Billboard Campaign"
                          />
                        </FormControl>
                        <IconButton
                          mt={8}
                          icon={<DeleteIcon />}
                          colorScheme="red"
                          variant="ghost"
                          onClick={() => setImageGroups((prev) => prev.length > 1 ? prev.filter((_, i) => i !== groupIndex) : [getEmptyImageGroup()])}
                          aria-label="Remove image group"
                        />
                      </HStack>

                      <FormControl>
                        <FormLabel>Images</FormLabel>
                        <Input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => updateImageGroup(groupIndex, { files: Array.from(e.target.files || []) })}
                        />
                        <FileNames files={group.files} />
                        <ExistingMediaList
                          items={group.images || []}
                          type="image"
                          onRemove={(mediaIndex) => updateImageGroup(groupIndex, { images: toArray(group.images).filter((_, i) => i !== mediaIndex) })}
                        />
                      </FormControl>
                    </Box>
                  ))}
                </VStack>
              </CardBody>
            </Card>
          ) : null}

          {category === 'policyholder_info' ? (
            <FormControl>
              <FormLabel>PDF Document</FormLabel>
              <Input type="file" accept=".pdf,application/pdf" {...register('pdf')} />
              {item?.pdfUrl && (
                <Badge colorScheme="blue" mt={3}>
                  Current PDF attached
                </Badge>
              )}
            </FormControl>
          ) : null}

          <Divider />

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

export default PostForm;
