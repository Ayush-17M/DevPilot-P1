package devPilot.backend.services;

import java.util.Map;
import java.util.UUID;

import org.jspecify.annotations.Nullable;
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

  // fecthing the detain from github
  @Transactional 
   public User upsertFromGitHub(Map<String, Object> attribute, String accessToken, String scopes) {
    
    Long githubId = LongtoLong(attribute.get("id"));
    String login = String.valueOf(attribute.get("login"));

    String name = attribute.get("name") != null ? String.valueOf(attribute.get("name")) : login;

    String avatarUrl = attribute.get("avatar_url") != null ? String.valueOf(attribute.get("avatar_url")) : null;

    String encryptedToken = tokenEncryptor.encrypt(accessToken);

    User user = userRepository.findByGithubId(githubId).orElseGet(User::new);
    user.setGithubId(githubId);
    user.setGithubUsername(login);
    user.setDisplayName(name);
    user.setAvatarUrl(avatarUrl);
    user.setAccessToken(encryptedToken);
    user.setTokenScope(scopes);

    return userRepository.save(user);    
  }
  
}
