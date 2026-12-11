package devPilot.backend.services.github;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GithubApiClientTests {
    @Test
    void requestsRecursiveTreeFromGitHubTreesEndpoint() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.github.com/repos/Ayush-17M/Age-Calculator/git/trees/main?recursive=1"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"tree\":[]}", MediaType.APPLICATION_JSON));

        var tree = new GithubApiClient(builder)
                .getRepoTree("test-token", "Ayush-17M", "Age-Calculator", "main");

        assertNotNull(tree);
        server.verify();
    }
}
