package devPilot.backend.services;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import devPilot.backend.entity.User;
import devPilot.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class UserService {
  
  @Autowired 
  private final UserRepository userRepository;

  @Autowired
  private final TextEncryptor tokenEncryptor;

  @Transactional(readOnly = true)
  public User requiredById(UUID id){
    return userRepository.findById(id)
           .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  public String decryptAccessToken(User user) {
    return tokenEncryptor.decrypt(user.getAccessToken());
  }

  public long LongtoLong(Object value) {
    if(value instanceof Number number) {
      return number.longValue();
    }
    return Long.parseLong(String.valueOf(value));
  }
  
}
