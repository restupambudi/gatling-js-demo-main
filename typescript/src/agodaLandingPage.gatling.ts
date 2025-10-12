import { scenario, exec, simulation, atOnceUsers, constantConcurrentUsers, global, getParameter } from "@gatling.io/core";
import { http, status } from "@gatling.io/http";

export default simulation((setUp) => {
    const vu = parseInt(getParameter("vu", "1"));

    const httpProtocol = http
        .baseUrl("https://www.agoda.com")
        .acceptHeader("application/json")
        .userAgentHeader(
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"

        );

    const scn = scenario("Agoda light test")
        .exec(
            http("Load homepage")
                .get("/")
                .check(status().is(200))
        );

    const assertion = global().failedRequests().count().lt(1.0);

    setUp(scn.injectOpen(atOnceUsers(vu)))
        .assertions(assertion)
        .protocols(httpProtocol);
});