import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import IconAnt from 'react-native-vector-icons/AntDesign';
import {apiUrl} from '../config/api';

type LikeProps = {
  newsId: string;
  initialLikes: number;
  initialLikedBy: string[];
};

const Like: React.FC<LikeProps> = ({ newsId, initialLikes, initialLikedBy }) => {
  const [likes, setLikes] = useState(initialLikes || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const likedBy = Array.isArray(initialLikedBy) ? initialLikedBy : [];

  useEffect(() => {
    const checkIfLiked = async () => {
      const userEmail = await AsyncStorage.getItem('email');
      if (userEmail && likedBy.includes(userEmail)) {
        setHasLiked(true);
      }
    };
    checkIfLiked();
  }, [likedBy]);

  const updateStateFromResponse = (data: any, userEmail: string) => {
    const updatedItem = Array.isArray(data) ? data[0] : data;

    if (updatedItem && typeof updatedItem === 'object') {
      if (typeof updatedItem.likes === 'number') {
        setLikes(updatedItem.likes);
      }

      if (Array.isArray(updatedItem.likedBy)) {
        setHasLiked(updatedItem.likedBy.includes(userEmail));
        return;
      }
    }

    setLikes(prevLikes => (hasLiked ? Math.max(0, prevLikes - 1) : prevLikes + 1));
    setHasLiked(prev => !prev);
  };

const handleLike = async () => {
  const userEmail = await AsyncStorage.getItem('email');

  if (!userEmail) {
    Alert.alert('Login Required', 'Please login to like this news.');
    return;
  }

  try {
    const candidateEndpoints = hasLiked
      ? [apiUrl(`/news/${newsId}/unlike`), apiUrl(`/newsEn/${newsId}/unlike`)]
      : [apiUrl(`/news/${newsId}/like`), apiUrl(`/newsEn/${newsId}/like`)];

    let response;

    for (const endpoint of candidateEndpoints) {
      try {
        response = await axios.put(endpoint, {userEmail});
        break;
      } catch (requestError: any) {
        if (requestError?.response?.status !== 404) {
          throw requestError;
        }
      }
    }

    if (!response) {
      throw new Error('Like endpoint not found');
    }

    updateStateFromResponse(response.data?.data, userEmail);
  } catch (error: any) {
    console.error('Error liking/unliking:', error);
    Alert.alert(
      'Error',
      error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.',
    );
  }
};


  return (
    <TouchableOpacity onPress={handleLike} style={styles.container} hitSlop={8} accessibilityLabel="Like">
      <IconAnt
        name={hasLiked ? 'heart' : 'hearto'}
        size={19}
        color={hasLiked ? '#e5520b' : '#44403c'}
      />
      <Text style={[styles.likesText, hasLiked && styles.likedText]}>
        {likes}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  likesText: {
    fontSize: 13,
    marginLeft: 6,
    color: '#44403c',
    fontFamily: 'Poppins-Medium',
  },
  likedText: {
    color: '#e5520b',
  },
});

export default Like;
