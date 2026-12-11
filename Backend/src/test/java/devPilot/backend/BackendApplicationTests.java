package devPilot.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.concurrent.Executor;

@SpringBootTest(properties = "app.indexing.recovery.enabled=false")
class BackendApplicationTests {
	@Autowired
	@Qualifier("indexingExecutor")
	private Executor indexingExecutor;

	@Test
	void contextLoads() {
		org.junit.jupiter.api.Assertions.assertNotNull(indexingExecutor);
	}

}
